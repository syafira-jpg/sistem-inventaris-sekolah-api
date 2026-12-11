require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Item = require('./models/Item');

const categoriesData = [
  { name: 'Elektronik', description: 'Peralatan elektronik dan audio-visual sekolah' },
  { name: 'Alat Tulis', description: 'Perlengkapan tulis dan presentasi kelas atau rapat' },
  { name: 'Perabot', description: 'Perabot pendukung kegiatan belajar dan acara sekolah' },
  { name: 'Olahraga', description: 'Peralatan olahraga siswa dan kegiatan ekstrakurikuler' }
];

const buildItemsByCategory = (catMap) => [
  // Elektronik (5 item)
  { name: 'Proyektor Epson EB-X51', description: 'Proyektor HDMI untuk presentasi kelas', stock: 6, condition: 'good', category: catMap['Elektronik'] },
  { name: 'Kamera DSLR Canon EOS 200D', description: 'Kamera dokumentasi kegiatan sekolah', stock: 3, condition: 'good', category: catMap['Elektronik'] },
  { name: 'Speaker Portable JBL', description: 'Speaker aktif untuk aula dan upacara', stock: 4, condition: 'minor_damage', category: catMap['Elektronik'] },
  { name: 'Mikrofon Wireless Shure', description: 'Set mikrofon nirkabel dua kanal', stock: 5, condition: 'good', category: catMap['Elektronik'] },
  { name: 'Kabel HDMI 10 Meter', description: 'Kabel koneksi layar ke proyektor atau TV', stock: 12, condition: 'good', category: catMap['Elektronik'] },

  // Alat Tulis (5 item)
  { name: 'Spidol Whiteboard Snowman', description: 'Spidol papan tulis isi ulang warna hitam', stock: 30, condition: 'good', category: catMap['Alat Tulis'] },
  { name: 'Penghapus Papan Tulis Magnetik', description: 'Penghapus whiteboard dengan lapisan magnet', stock: 25, condition: 'good', category: catMap['Alat Tulis'] },
  { name: 'Penggaris Kayu Panjang 100 cm', description: 'Penggaris guru untuk papan tulis dan geometri', stock: 18, condition: 'good', category: catMap['Alat Tulis'] },
  { name: 'Gunting Kertas Stainless', description: 'Gunting ukuran sedang untuk keperluan praktik', stock: 20, condition: 'minor_damage', category: catMap['Alat Tulis'] },
  { name: 'Stapler Besar HD-10', description: 'Stapler dokumen dan berkas administrasi', stock: 15, condition: 'good', category: catMap['Alat Tulis'] },

  // Perabot (5 item)
  { name: 'Meja Lipat Serbaguna', description: 'Meja lipat untuk kegiatan bazar atau pameran', stock: 14, condition: 'good', category: catMap['Perabot'] },
  { name: 'Kursi Lipat Besi', description: 'Kursi lipat tambahan untuk ruang pertemuan', stock: 40, condition: 'good', category: catMap['Perabot'] },
  { name: 'Papan Display Beroda', description: 'Papan pajangan informasi dan mading acara', stock: 5, condition: 'good', category: catMap['Perabot'] },
  { name: 'Troli Barang Lipat', description: 'Troli angkut barang inventaris berat', stock: 3, condition: 'minor_damage', category: catMap['Perabot'] },
  { name: 'Rak Buku Portabel', description: 'Rak dorong untuk buku perpustakaan atau pameran', stock: 4, condition: 'good', category: catMap['Perabot'] },

  // Olahraga (5 item)
  { name: 'Bola Basket Molten Ukuran 7', description: 'Bola basket standar latihan siswa', stock: 10, condition: 'good', category: catMap['Olahraga'] },
  { name: 'Bola Voli Mikasa V300W', description: 'Bola voli untuk jam PJOK dan turnamen', stock: 8, condition: 'good', category: catMap['Olahraga'] },
  { name: 'Raket Badminton Yonex', description: 'Raket bulutangkis latihan ekstrakurikuler', stock: 12, condition: 'minor_damage', category: catMap['Olahraga'] },
  { name: 'Cone Kerucut Latihan', description: 'Penanda jalur lari dan latihan ketangkasan', stock: 35, condition: 'good', category: catMap['Olahraga'] },
  { name: 'Stopwatch Digital', description: 'Stopwatch untuk pencatatan waktu lari dan olahraga', stock: 9, condition: 'good', category: catMap['Olahraga'] }
];

const runSeed = async () => {
  await connectDB();

  const existingAdmin = await User.findOne({ email: 'admin@sekolah.sch.id' });
  if (!existingAdmin) {
    await User.create({
      name: 'Admin Inventaris',
      email: 'admin@sekolah.sch.id',
      password: 'Password123!',
      role: 'admin',
      created_by: 'seed',
      updated_by: 'seed'
    });
  }

  const existingUser = await User.findOne({ email: 'siswa@sekolah.sch.id' });
  if (!existingUser) {
    await User.create({
      name: 'Budi Siswa',
      email: 'siswa@sekolah.sch.id',
      password: 'Password123!',
      role: 'user',
      created_by: 'seed',
      updated_by: 'seed'
    });
  }

  const catMap = {};
  for (const cat of categoriesData) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $setOnInsert: { ...cat, created_by: 'seed', updated_by: 'seed' } },
      { upsert: true, new: true }
    );
    catMap[cat.name] = doc._id;
  }

  const items = buildItemsByCategory(catMap);
  for (const item of items) {
    await Item.findOneAndUpdate(
      { name: item.name },
      { $setOnInsert: { ...item, created_by: 'seed', updated_by: 'seed' } },
      { upsert: true, new: true }
    );
  }

  console.log('Seed data berhasil dijalankan');
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});