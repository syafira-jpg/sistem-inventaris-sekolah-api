# Sistem Inventaris Sekolah (Backend API)

Backend API untuk pengelolaan data barang inventaris sekolah, alur peminjaman dan pengembalian barang, pencatatan log aktivitas, serta integrasi aktivitas eksternal.

## Fitur Utama
- Autentikasi pengguna dan otorisasi berbasis *role*
- Manajemen data barang inventaris (`/api/items`)
- Alur peminjaman barang (`/api/loans`) dan pengembalian barang (`/api/returns`)
- Pencatatan riwayat log aktivitas (`/api/activity-logs`) dan *endpoint* eksternal (`/api/external/activity`) dengan validasi API key
- Dokumentasi API interaktif menggunakan Swagger UI

## Teknologi yang Digunakan
- Node.js & Express.js
- MongoDB & Mongoose
- Jest & Supertest (pengujian otomatis)
- Swagger UI Express (dokumentasi API)

## Environment Variables
Salin file `.env.example` menjadi `.env`, lalu sesuaikan nilainya:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<db_name>
JWT_SECRET=your_jwt_secret
EXTERNAL_API_KEY=your_external_api_key