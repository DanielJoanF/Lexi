import 'dotenv/config';
import mongoose from 'mongoose';
import Document from '../models/Document.js';

const sampleDocuments = [
  {
    title: 'Proses Fotosintesis pada Tumbuhan',
    originalText: 'Fotosintesis adalah proses biokimia pembuatan zat makanan seperti amilum yang dilakukan oleh tumbuhan, terutama alga dan tumbuhan yang mengandung klorofil dengan bantuan energi cahaya matahari. Proses ini sangat krusial bagi kelangsungan ekosistem bumi karena memproduksi oksigen yang dihirup oleh makhluk hidup.',
    simplifiedText: 'Fotosintesis adalah cara tumbuhan membuat makanannya sendiri dengan bantuan cahaya matahari. Proses ini sangat penting karena menghasilkan oksigen yang kita gunakan untuk bernapas.',
    summary: [
      'Tumbuhan menggunakan cahaya matahari untuk membuat makanan.',
      'Proses pembuatan makanan ini disebut fotosintesis.',
      'Fotosintesis menghasilkan oksigen yang dibutuhkan makhluk hidup untuk bernapas.'
    ],
    difficultWords: [
      { word: 'biokimia', definition: 'Proses kimia yang terjadi di dalam tubuh makhluk hidup.' },
      { word: 'amilum', definition: 'Zat tepung atau karbohidrat yang dihasilkan oleh tumbuhan.' },
      { word: 'klorofil', definition: 'Zat hijau daun yang berfungsi menyerap cahaya matahari.' },
      { word: 'krusial', definition: 'Sangat penting atau menentukan.' },
      { word: 'ekosistem', definition: 'Hubungan timbal balik antara makhluk hidup dengan lingkungannya.' }
    ]
  },
  {
    title: 'Sistem Tata Surya Kita',
    originalText: 'Sistem Tata Surya adalah kumpulan benda langit yang terdiri atas sebuah bintang yang disebut Matahari dan semua objek yang terikat oleh gaya gravitasinya. Objek-objek tersebut termasuk delapan planet yang telah diketahui dengan orbit berbentuk elips, lima planet kerdil, 173 satelit alami yang telah diidentifikasi, dan miliaran benda langit kecil lainnya.',
    simplifiedText: 'Tata surya kita terdiri dari Matahari dan semua benda langit yang berputar di sekitarnya karena gaya gravitasi. Benda langit ini termasuk bumi, planet-planet lain, bulan, dan asteroid.',
    summary: [
      'Tata surya berpusat pada Matahari.',
      'Semua planet dan benda langit lainnya berputar mengelilingi Matahari.',
      'Gaya gravitasi Matahari menjaga planet-planet tetap pada jalurnya (orbit).'
    ],
    difficultWords: [
      { word: 'gravitasi', definition: 'Gaya tarik-menarik yang terjadi antara semua partikel yang mempunyai massa di alam semesta.' },
      { word: 'orbit', definition: 'Jalan atau lintasan yang dilalui oleh benda langit saat mengelilingi benda langit lainnya.' },
      { word: 'elips', definition: 'Bentuk lingkaran yang lonjong atau oval.' },
      { word: 'satelit alami', definition: 'Benda langit yang mengorbit planet (contohnya Bulan yang mengorbit Bumi).' }
    ]
  },
  {
    title: 'Manfaat Membaca Buku untuk Stimulasi Otak',
    originalText: 'Membaca buku secara konsisten dapat menstimulasi aktivitas kognitif pada otak manusia. Ketika membaca, otak melakukan pemrosesan visual, interpretasi semantik, dan melatih daya ingat jangka pendek. Kebiasaan ini terbukti secara klinis dapat meminimalkan risiko degradasi fungsi otak pada usia lanjut, seperti demensia.',
    simplifiedText: 'Membaca buku secara teratur sangat baik untuk melatih otak kita. Saat membaca, otak kita bekerja untuk memahami arti kata dan mengingat informasi. Kebiasaan membaca dapat membantu menjaga otak kita tetap sehat dan aktif hingga usia tua.',
    summary: [
      'Membaca buku melatih dan merangsang kerja otak kita.',
      'Saat membaca, otak kita belajar memahami gambar/kata dan melatih ingatan.',
      'Membaca teratur bisa mencegah kepikunan atau penurunan fungsi otak saat tua.'
    ],
    difficultWords: [
      { word: 'konsisten', definition: 'Teratur, terus-menerus, atau tidak berubah-ubah.' },
      { word: 'kognitif', definition: 'Berhubungan dengan atau melibatkan proses mental seperti berpikir, belajar, dan mengingat.' },
      { word: 'interpretasi', definition: 'Tindakan menjelaskan, menafsirkan, atau menerjemahkan arti sesuatu.' },
      { word: 'semantik', definition: 'Hubungan antara tanda atau lambang dengan artinya (makna kata).' },
      { word: 'degradasi', definition: 'Kemunduran, penurunan, atau penyusutan mutu/fungsi.' },
      { word: 'demensia', definition: 'Kondisi penurunan daya ingat dan kemampuan berpikir (kepikunan).' }
    ]
  }
];

const seedDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI tidak ditemukan di file .env');
    }

    console.log('Menghubungkan ke database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Berhasil terhubung ke MongoDB.');

    // Hapus data lama agar tidak bertumpuk
    console.log('Membersihkan data dokumen lama...');
    await Document.deleteMany({});

    // Masukkan data baru
    console.log('Memasukkan data dokumen contoh...');
    await Document.insertMany(sampleDocuments);
    console.log('Database berhasil diisi dengan data contoh!');

    // Tutup koneksi
    await mongoose.connection.close();
    console.log('Koneksi database ditutup.');
    process.exit(0);
  } catch (error) {
    console.error('Terjadi kesalahan saat seeding:', error);
    process.exit(1);
  }
};

seedDB();
