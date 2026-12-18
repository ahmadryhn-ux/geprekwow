# GeprekWOW untuk UAS MPPL

Aplikasi ini berjalan di browser dengan React, Vite, dan Tailwind CSS. Vite menyajikan file frontend. Aplikasi tidak memerlukan server aplikasi, database, API key, atau layanan pembayaran.

## Menjalankan di Windows

Buka PowerShell di folder yang berisi `package.json`. Saat pertama memasang dari repo, jalankan `npm.cmd ci`. Setelah itu gunakan `npm.cmd run dev` dan buka alamat **Local** yang dicetak Vite. Jika server sudah berjalan, gunakan alamatnya.

Gunakan dua tab dengan browser, profil, alamat, dan port yang sama. Data disimpan di localStorage dan perubahan disinkronkan antartab. Tab admin memakai sessionStorage untuk sesi login.

## Skenario presentasi

1. Buka katalog di tab pertama. Di tab kedua buka alamat yang sama dengan tambahan `#admin`. Pilih **Gunakan Akun Demo** atau masuk dengan username `admin` dan kata sandi `wow123`.
2. Di katalog, coba cari menu, pilih kategori, dan tekan ikon hati. Pilih Geprek Original, atur level pedas, tambahkan catatan dan pilih dua porsi. Total awal Rp30.000.
3. Buka keranjang dan pilih **Checkout**. Isi nama contoh. Untuk makan di tempat, isi nomor meja. Pilih tunai dan buat pesanan. Biarkan pelacakan pesanan terbuka.
4. Pada tab admin, buka **Pesanan** dan pilih nomor pesanan baru. Konfirmasi pembayaran tunai. Lanjutkan dari **Proses Pesanan** ke **Tandai Siap** dan **Selesaikan Pesanan**. Perhatikan perubahan status pada tab pelanggan.
5. Periksa **Transaksi**, **Stok Bahan**, dan **Laporan Penjualan**. Stok berkurang saat checkout. Hanya transaksi lunas yang menambah pendapatan pada tanggal pembayaran. Pembatalan pesanan aktif memulihkan stok dan mengeluarkan transaksi dari laporan.
6. Ulangi dengan pilihan bungkus dan QRIS. Tombol simulasi mencatat pembayaran lunas tanpa transaksi uang. Gambar kode hanyalah ilustrasi.
7. Coba **Kelola Menu** untuk mengganti harga, memilih gambar lokal, dan menentukan resep per porsi. Ketersediaan menu mengikuti bahan yang paling terbatas. Ubah stok di **Stok Bahan** dan cek katalog.
8. Di **AI Business Assistant**, pilih menu terlaris, rekomendasi stok, tren penjualan, atau saran bisnis. Simulasi berbasis kata kunci dan kalkulasi lokal menggunakan transaksi lunas, tanpa Gemini. Kebutuhan pembelian memperhitungkan stok minimum ditambah taksiran kebutuhan tiga hari dari pemakaian tujuh hari terakhir, dikurangi persediaan saat ini.

Gunakan **Atur Ulang Demo** hanya bila ingin menghapus data demo di alamat ini dan mengembalikan data contoh. Tindakan ini berlaku juga untuk tab lain di alamat yang sama. Data awal berisi riwayat penjualan contoh 14 hari dan tiga pesanan aktif. Pesanan contoh hanya muncul di admin.

## Pemeriksaan dan batasan

- `npm.cmd test` menjalankan pengujian logika pesanan, stok, dan laporan.
- `npm.cmd run lint` memeriksa kode. `npm.cmd run build` menghasilkan frontend statis di folder `dist`.
- Login, pembayaran, dan analisis bisnis adalah simulasi. Gunakan data fiktif. Tidak ada keamanan server, sinkronisasi lintas perangkat, atau jaminan transaksi bersamaan.
- Foto ilustrasi menu disimpan lokal. Lihat [prompt aset](ASSETS.md).
