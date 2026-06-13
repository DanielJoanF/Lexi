import Document from '../models/Document.js';

/**
 * GET /api/admin/analitik
 * Mengambil statistik analitik dokumen untuk panel admin dashboard.
 */
export const getAnalitik = async (req, res, next) => {
  try {
    const now = new Date();

    // 1. Hitung Rentang Waktu (Statistik Waktu)
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Awal minggu (Minggu)
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [hariIni, mingguIni, bulanIni, tahunIni] = await Promise.all([
      Document.countDocuments({ createdAt: { $gte: startOfToday }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfWeek }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfMonth }, deletedAt: null }),
      Document.countDocuments({ createdAt: { $gte: startOfYear }, deletedAt: null }),
    ]);

    // 2. Tren Aktivitas Unggahan Bulanan (6 Bulan Terakhir)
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

    // 3. Proporsi Format Berkas (PDF, DOCX, TXT/OCR)
    const allDocs = await Document.find({ deletedAt: null }).select('title');
    let pdfCount = 0;
    let docxCount = 0;
    let txtCount = 0;

    allDocs.forEach(doc => {
      const title = (doc.title || '').toLowerCase();
      if (title.endsWith('.pdf')) {
        pdfCount++;
      } else if (title.endsWith('.docx')) {
        docxCount++;
      } else {
        txtCount++;
      }
    });

    // Sesuaikan nilai default minimal 0 jika database kosong
    const dataPaiBerkas = [
      { name: 'PDF', value: pdfCount, color: '#ef4444' },
      { name: 'DOCX', value: docxCount, color: '#3b82f6' },
      { name: 'TXT/OCR', value: txtCount, color: '#f59e0b' }
    ];

    // 4. Log Aktivitas Unggahan Terbaru (5 Teratas)
    const latestDocs = await Document.find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(5);

    const logAktivitas = latestDocs.map((doc, idx) => {
      const title = doc.title || '';
      let tipeFile = 'TXT';
      if (title.toLowerCase().endsWith('.pdf')) {
        tipeFile = 'PDF';
      } else if (title.toLowerCase().endsWith('.docx')) {
        tipeFile = 'DOCX';
      }

      const waktu = new Date(doc.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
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
