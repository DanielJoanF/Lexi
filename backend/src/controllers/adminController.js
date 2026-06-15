import Document from '../models/Document.js';
import ActivityLog from '../models/ActivityLog.js';
import SystemConfig from '../models/SystemConfig.js';

/**
 * GET /api/admin/analitik
 * Mengambil statistik analitik dokumen untuk panel admin dashboard (legacy).
 */
export const getAnalitik = async (req, res, next) => {
  try {
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [hariIni, mingguIni, bulanIni, tahunIni] = await Promise.all([
      Document.countDocuments({ createdAt: { $gte: startOfToday }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfWeek }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfMonth }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfYear }, deletedAt: null }),
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const docsLast6Months = await Document.find({
      createdAt: { $gte: sixMonthsAgo },
      deletedAt: null
    }).select('createdAt');

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyCounts = {};
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(now.getMonth() - i);
      monthlyCounts[monthNames[d.getMonth()]] = 0;
    }

    docsLast6Months.forEach(doc => {
      const monthName = monthNames[doc.createdAt.getMonth()];
      if (monthlyCounts[monthName] !== undefined) {
        monthlyCounts[monthName]++;
      }
    });

    const dataBulanan = Object.keys(monthlyCounts).reverse().map(name => ({
      name,
      unggahan: monthlyCounts[name]
    }));

    const allDocs = await Document.find({ deletedAt: null }).select('title');
    let pdfCount = 0;
    let docxCount = 0;
    let txtCount = 0;

    allDocs.forEach(doc => {
      const title = (doc.title || '').toLowerCase();
      if (title.endsWith('.pdf')) pdfCount++;
      else if (title.endsWith('.docx')) docxCount++;
      else txtCount++;
    });

    const dataPaiBerkas = [
      { name: 'PDF', value: pdfCount, color: '#ef4444' },
      { name: 'DOCX', value: docxCount, color: '#3b82f6' },
      { name: 'TXT/OCR', value: txtCount, color: '#f59e0b' }
    ];

    const latestDocs = await Document.find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(5);

    const logAktivitas = latestDocs.map((doc) => {
      const title = doc.title || '';
      let tipeFile = 'TXT';
      if (title.toLowerCase().endsWith('.pdf')) tipeFile = 'PDF';
      else if (title.toLowerCase().endsWith('.docx')) tipeFile = 'DOCX';

      const waktu = new Date(doc.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });

      return {
        id: doc._id.toString().substring(0, 8).toUpperCase(),
        pengguna: 'Siswa Tamu',
        aksi: 'Unggah & Penyederhanaan',
        namaFile: title,
        tipeFile,
        waktu
      };
    });

    res.status(200).json({
      success: true,
      statistikWaktu: { hariIni, mingguIni, bulanIni, tahunIni },
      dataBulanan,
      dataPaiBerkas,
      logAktivitas
    });

  } catch (error) {
    next(error);
  }
};

// ================================================================
// NEW ADMIN DASHBOARD ENDPOINTS
// ================================================================

/**
 * GET /api/admin/statistics?period=daily|weekly|monthly|yearly
 * Statistik ringkas + data chart berdasarkan periode.
 */
export const getStatistics = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;
    const now = new Date();

    // --- Stat Cards ---
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    const [totalDocs, docsToday, docsYesterday] = await Promise.all([
      Document.countDocuments({ deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfToday }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfYesterday, $lt: startOfToday }, deletedAt: null }),
    ]);

    // Unique users today (from ActivityLog)
    let activeUsersToday = 0;
    try {
      const uniqueUsers = await ActivityLog.distinct('pengguna', { createdAt: { $gte: startOfToday } });
      activeUsersToday = uniqueUsers.length;
    } catch { activeUsersToday = 0; }

    // Average processing time (mock — we don't track processing time in the schema)
    const avgProcessTime = 2.4;

    // Percentage change for docs today vs yesterday
    const docsChange = docsYesterday > 0
      ? Math.round(((docsToday - docsYesterday) / docsYesterday) * 100)
      : docsToday > 0 ? 100 : 0;

    const statCards = {
      totalDocs,
      docsToday,
      activeUsersToday,
      avgProcessTime,
      docsChange,
    };

    // --- Chart Data ---
    let chartData = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    if (period === 'daily') {
      // Last 24 hours, per hour
      for (let i = 23; i >= 0; i--) {
        const hourStart = new Date(now);
        hourStart.setHours(now.getHours() - i, 0, 0, 0);
        const hourEnd = new Date(hourStart);
        hourEnd.setHours(hourStart.getHours() + 1);
        const count = await Document.countDocuments({
          createdAt: { $gte: hourStart, $lt: hourEnd },
          deletedAt: null
        });
        chartData.push({
          label: `${hourStart.getHours().toString().padStart(2, '0')}:00`,
          dokumen: count
        });
      }
    } else if (period === 'weekly') {
      // Last 7 days
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      for (let i = 6; i >= 0; i--) {
        const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);
        const count = await Document.countDocuments({
          createdAt: { $gte: dayStart, $lt: dayEnd },
          deletedAt: null
        });
        chartData.push({
          label: `${dayNames[dayStart.getDay()]} ${dayStart.getDate()}`,
          dokumen: count
        });
      }
    } else if (period === 'monthly') {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - (i * 7) - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 7);
        const count = await Document.countDocuments({
          createdAt: { $gte: weekStart, $lt: weekEnd },
          deletedAt: null
        });
        chartData.push({
          label: `Minggu ${4 - i}`,
          dokumen: count
        });
      }
    } else if (period === 'yearly') {
      // Last 12 months
      for (let i = 11; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        const count = await Document.countDocuments({
          createdAt: { $gte: monthStart, $lt: monthEnd },
          deletedAt: null
        });
        chartData.push({
          label: monthNames[monthStart.getMonth()],
          dokumen: count
        });
      }
    }

    res.status(200).json({
      success: true,
      data: { statCards, chartData, period }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/statistics/formats
 * Proporsi format berkas yang diupload.
 */
export const getFormatStats = async (req, res, next) => {
  try {
    const allDocs = await Document.find({ deletedAt: null }).select('title');
    const counts = { PDF: 0, PNG: 0, JPG: 0, DOCX: 0, Lainnya: 0 };

    allDocs.forEach(doc => {
      const title = (doc.title || '').toLowerCase();
      if (title.endsWith('.pdf')) counts.PDF++;
      else if (title.endsWith('.png')) counts.PNG++;
      else if (title.endsWith('.jpg') || title.endsWith('.jpeg')) counts.JPG++;
      else if (title.endsWith('.docx')) counts.DOCX++;
      else counts.Lainnya++;
    });

    const total = allDocs.length;
    const colors = { PDF: '#EF4444', PNG: '#22C55E', JPG: '#F59E0B', DOCX: '#4F8EF7', Lainnya: '#94A3B8' };
    const data = Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: colors[name],
      percentage: total > 0 ? Math.round((value / total) * 100) : 0
    }));

    res.status(200).json({
      success: true,
      data: { formats: data, total }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users/active
 * User yang aktif dalam 24 jam terakhir.
 */
export const getActiveUsers = async (req, res, next) => {
  try {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    // Group by pengguna from ActivityLog
    const pipeline = [
      { $match: { createdAt: { $gte: oneDayAgo } } },
      {
        $group: {
          _id: '$pengguna',
          docsCount: { $sum: 1 },
          lastActive: { $max: '$createdAt' }
        }
      },
      { $sort: { lastActive: -1 } },
      { $limit: 10 }
    ];

    let users = [];
    try {
      const result = await ActivityLog.aggregate(pipeline);
      users = result.map(u => ({
        name: u._id,
        docsCount: u.docsCount,
        lastActive: u.lastActive
      }));
    } catch {
      users = [];
    }

    res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/documents?page=1&limit=10&search=&format=&sort=desc
 * Daftar dokumen dengan pagination, search, filter, dan sort.
 */
export const getAdminDocuments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const format = req.query.format || '';
    const sortDir = req.query.sort === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { deletedAt: null };
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }
    if (format) {
      const ext = `.${format.toLowerCase()}`;
      filter.title = { ...filter.title, $regex: `${ext}$`, $options: 'i' };
    }

    const [docs, total] = await Promise.all([
      Document.find(filter)
        .sort({ createdAt: sortDir })
        .skip(skip)
        .limit(limit)
        .select('title originalText simplifiedText summary difficultWords createdAt'),
      Document.countDocuments(filter)
    ]);

    // Compute word count and format for each doc
    const data = docs.map(doc => {
      const title = doc.title || '';
      let fileFormat = 'TXT';
      if (title.toLowerCase().endsWith('.pdf')) fileFormat = 'PDF';
      else if (title.toLowerCase().endsWith('.png')) fileFormat = 'PNG';
      else if (title.toLowerCase().endsWith('.jpg') || title.toLowerCase().endsWith('.jpeg')) fileFormat = 'JPG';
      else if (title.toLowerCase().endsWith('.docx')) fileFormat = 'DOCX';

      const wordCount = (doc.originalText || '').split(/\s+/).filter(Boolean).length;

      return {
        _id: doc._id,
        title,
        fileFormat,
        createdAt: doc.createdAt,
        wordCount,
        status: doc.simplifiedText ? 'processed' : 'failed',
      };
    });

    res.status(200).json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/documents/:id
 * Detail lengkap satu dokumen.
 */
export const getAdminDocumentById = async (req, res, next) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      deletedAt: null
    });

    if (!doc) {
      const err = new Error('Dokumen tidak ditemukan.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    res.status(200).json({
      success: true,
      data: doc
    });
  } catch (error) {
    if (error.name === 'CastError') {
      const err = new Error('ID dokumen tidak valid.');
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }
    next(error);
  }
};

/**
 * DELETE /api/admin/documents/:id
 * Soft delete dokumen.
 */
export const deleteAdminDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { deletedAt: new Date() },
      { new: true }
    );

    if (!doc) {
      const err = new Error('Dokumen tidak ditemukan atau sudah dihapus.');
      err.code = 'NOT_FOUND';
      throw err;
    }

    res.status(200).json({
      success: true,
      message: 'Dokumen berhasil dihapus.'
    });
  } catch (error) {
    if (error.name === 'CastError') {
      const err = new Error('ID dokumen tidak valid.');
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }
    next(error);
  }
};

/**
 * GET /api/admin/settings
 * Mengambil pengaturan sistem aktif.
 */
export const getSettings = async (req, res, next) => {
  try {
    const config = await SystemConfig.getOrCreate();
    res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/settings
 * Memperbarui pengaturan sistem.
 */
export const updateSettings = async (req, res, next) => {
  try {
    const config = await SystemConfig.getOrCreate();

    const fields = [
      'siteName',
      'maxUploadSize',
      'allowedFormats',
      'primaryProvider',
      'fallbackProvider',
      'maxOutputLength',
      'enableCaching',
      'theme',
      'accentColor'
    ];

    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        config[field] = req.body[field];
      }
    });

    await config.save();

    res.status(200).json({
      success: true,
      message: 'Pengaturan berhasil disimpan.',
      data: config
    });
  } catch (error) {
    next(error);
  }
};

