> Laporan versi awal. Revisi kartu dan musik menambah lima pilihan Spotify dengan sampul asli dari Spotify. Delapan tautan pilihan diuji saat layanan offline dan lebar halaman diperiksa kembali di delapan ukuran. Skor Lighthouse di bawah berasal dari versi awal.

# Hasil pengujian portofolio Ardhan

Pengujian memakai Chromium 158 headless, Playwright dan server HTTP lokal. Lebar yang diperiksa 360, 390, 430, 768, 1024, 1366, 1440 dan 1920 px.

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| Navigasi, tema dan tata letak | PASS | Kelima menu mengaktifkan bagian yang tepat. Lebar dokumen sama dengan viewport pada dua tema dan delapan lebar. |
| Kartu dan tali | PASS | Drag mouse menggeser posisi kiri kartu dari 862 ke 983 px, kemudian ke 812 px setelah dilepas. Koordinat tali ikut berubah. Simulasi sentuh dan tombol panah juga menggerakkan kartu. |
| Orbit | PASS | Drag dan swipe mengubah posisi ikon, gerakan berlanjut sesudah lepas. Semua 13 teknologi terjangkau lewat keyboard. Kotak ikon yang terlihat tidak bertumpuk pada sampel posisi keyboard di delapan ukuran. |
| Carousel dan detail | PASS | Drag desktop dari Health Plus ke LibTrack, swipe ke Notes App. Empat detail, 14 gambar, tombol kembali, Back, Forward dan Escape diuji. |
| Sertifikat dan CV | PASS | Empat dokumen dapat dibuka. Zoom, navigasi, Escape dan unduhan dicoding.jpg serta PDF CV berhasil. |
| Motion graphic | PASS | Urutan berakhir di CREATE dan Replay mengulang dari awal. Saat jeda, waktu tetap 817 ms. Setelah dilanjutkan mencapai 1050 ms, lalu berhenti saat di luar layar. Reduced motion menampilkan komposisi akhir. |
| Spotify | Uji offline | Delapan pilihan lagu memperbarui judul dan tautan Spotify saat koneksi layanan diblokir. |
| Demo | PASS lokal | LibTrack, Notes dan Puzzle Cam merespons HTTP 200. QR dihasilkan secara lokal. Kamera simulasi memuat MediaPipe, WebAssembly dan model tangan, lalu memulai pembuatan puzzle dengan Space. |
| Form | PASS untuk validasi | Input kosong menampilkan peringatan. Form valid menyiapkan draf melalui mailto. Tidak ada pengiriman otomatis. |
| Aset | PASS | Berkas media asli diperiksa byte per byte. Seluruh tujuan tautan lama dipertahankan, jalur lokal dan anchor diperiksa. Tidak ada exception JavaScript halaman utama selama pengujian. |

## Performa

Lighthouse 13.7.0, simulasi seluler di localhost pada pengujian terakhir mencatat Performance 100/100, Accessibility 100/100, LCP 1,5 detik, CLS 0 dan Total Blocking Time 10 ms. Skor bisa berubah di hosting. Tidak ada pengukuran FPS berkelanjutan.

## Audit visual dan kode

- PASS untuk struktur dan interaksi lokal. index.html:36 memuat navbar, index.html:238 memakai nama kartu yang terbaca serta petunjuk khusus, index.html:1253 memuat form berlabel.
- PASS untuk tujuan visual. Manrope lokal menjaga keterbacaan nama panjang. Biru menandai peran, aksi dan tali. Kaca terbatas pada navigasi dan kontrol. Ruang kosong memisahkan foto, riwayat dan karya tanpa menambah panel.
- PASS untuk ritme dan gerak. Energi 3, ritme 3, gerak 3. Komposisi dua kolom, potret tiga bagian, timeline, carousel dan elips bergantian. js/interaction.js:113 mengatur redaman kartu dan js/interaction.js:213 menghitung kedalaman ikon.
- PASS untuk konten dan ketahanan lokal. js/astro.js:109 menangani tautan langsung dan history. js/motion.js:156 menghentikan penjadwalan di luar viewport. Tidak ada statistik kemampuan atau pengalaman buatan.

## Batas pemeriksaan

Video ditinjau melalui rangkaian frame per detik sepanjang tiga rekaman. Gerakan dibangun dengan kode dan disesuaikan dengan identitas Ardhan. Tidak ada video referensi di situs. Berkas tambahan references/command.md tidak tersedia dalam paket web-design-guidelines yang terpasang, sehingga pemeriksaan menggunakan panduan yang tersedia dan pengujian browser.

Belum diverifikasi pada HP fisik, Safari atau Firefox, deteksi tangan manusia, akun Spotify langsung, pengiriman email, izin unduh APK Google Drive, tujuan eksternal lainnya dan hosting produksi. Kesalahan jaringan saat simulasi Spotify offline memang dipicu untuk memeriksa pesan gagal.
