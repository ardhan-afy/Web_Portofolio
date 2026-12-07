# Portofolio Ardhan

Website statis Muhammad Rasyid Anfyardhana, Web Developer dan siswa Rekayasa Perangkat Lunak di SMK Krian 1, Sidoarjo. Source berasal dari arsip web portofolio(3).zip yang dilampirkan. Tidak ada proses build, instalasi npm, backend, atau database untuk halaman utama.

## Menjalankan di Windows

1. Ekstrak ZIP ke folder baru, misalnya `C:\laragon\www\ardhan`. Pastikan `index.html` ada di dalamnya.
2. Untuk Laragon, klik **Start All** lalu buka `http://localhost/ardhan/`. Untuk VS Code, buka folder tersebut, klik kanan `index.html` dan pilih **Open with Live Server** jika ekstensi tersedia.
3. Alternatifnya, buka PowerShell di folder yang berisi `index.html`, jalankan `py -m http.server 8000` lalu buka `http://localhost:8000/`. Gunakan `python -m http.server 8000` bila Python terpasang dengan nama itu. Tekan Ctrl+C untuk berhenti.
4. Gunakan localhost atau HTTPS untuk mencoba kamera, modul JavaScript dan service worker. Membuka file melalui klik ganda dapat membatasi fitur demo.

## Upload ke cPanel

1. Cadangkan isi document root tujuan. Pilih folder kosong, subdomain, atau subfolder seperti `public_html/ardhan/` jika domain utama sudah menjalankan website lain.
2. Salin **isi** ZIP supaya `index.html` berada tepat di folder tujuan bersama `assets`, `css`, `cv`, `js`, `projects` dan `sertifikat`. README dan laporan pengujian boleh disimpan hanya di laptop. Jangan biarkan arsip ZIP berada di folder publik.
3. Aktifkan HTTPS. Pastikan server mengirim file .mjs sebagai JavaScript dan .wasm sebagai application/wasm. Jika Puzzle Cam gagal, cek tab Network di DevTools dan izin kamera situs.
4. Uji tautan, dokumen, suara dan kamera dari domain akhir. Bila pernah memasang versi lama, lakukan Ctrl+F5. Jika PWA masih menampilkan versi lama, perbarui service worker dari DevTools. Hindari menghapus data situs sebelum mencadangkan catatan dan inventaris lokal.

## GitHub Pages

1. Buat repositori baru. Letakkan index.html dan enam folder pendukung langsung di root. Gunakan Git atau GitHub Desktop untuk mengunggah seluruh struktur. Hindari memasukkan ZIP, laporan uji, atau screenshot ke direktori publik.
2. Commit dan push ke branch main. Di Settings → Pages pilih Deploy from a branch, main, lalu /(root) dan Save.
3. Buka URL yang ditampilkan GitHub setelah deployment selesai. Aset memakai jalur relatif sehingga situs dapat dipasang di subfolder repositori.
4. Sebelum publikasi, pastikan foto, kontak, PDF CV, dan sertifikat memang boleh dibagikan. File statis dapat diakses langsung oleh pengunjung.

## Cara mencoba interaksi

- Tarik kartu pada bagian foto, lalu lepaskan. Saat kartu mendapat fokus, gunakan panah atau Enter. Tombol jeda menghentikan gerak otomatis. Jika sistem memakai reduced motion, tampilan akhir motion graphic ditampilkan langsung.
- Di layar kecil, navbar berada di atas. Saat digulir, akses jeda tetap ada di kanan bawah. Kembali ke Home untuk tema dan pintasan musik.
- Geser carousel atau gunakan tombol panah. Klik proyek tengah untuk membuka detail. Klik gambar untuk memperbesar. Tombol Kembali, Escape dan Back browser menutup detail. Forward membuka ulang.
- Pilih Certificates atau CV. Gunakan Zoom, tombol panah, Unduh, atau Escape. Unduh pada lightbox menyimpan gambar yang sedang dibuka. PDF asli tersedia pada tautan di panel.
- Putar Tech Stack dengan drag horizontal, swipe atau panah. Pada HP, teknologi bergantian melewati sisi belakang orbit. Seluruh 13 nama tetap tersedia.
- Kontrol Spotify menunggu umpan balik layanan. Jika embed diblokir, gunakan Buka di Spotify. Pemutaran bergantung pada akun, wilayah, jaringan, dan kebijakan browser.
- Form memvalidasi nama, email dan pesan lalu menyiapkan draf mailto. Pengunjung perlu menekan Kirim di aplikasi email. Bila aplikasi tidak terpasang, gunakan alamat email atau WhatsApp yang ditampilkan.

## Perubahan per bagian

| Bagian | Hasil dan alasan |
| --- | --- |
| Hero | Nama dan jenis pekerjaan terlihat bersama foto asli. Tali biru, pengait metal dan bayangan kartu memberi petunjuk bahwa kartu dapat ditarik. |
| Navigasi | Kaca hanya pada navigasi dan kontrol. Indikator aktif bergerak saat berpindah bagian. Tema dan pilihan gerak disimpan di perangkat. |
| About dan Journey | Potret transparan di antara identitas dan cerita belajar. Riwayat pendidikan, PKL serta kegiatan disusun berdasarkan periode dengan logo dan lokasi asli. |
| Music | Sampul, daftar delapan lagu, pilihan aktif, dan kontrol Spotify. |
| Motion | IDEA, CODE dan CREATE berlangsung 8,6 detik. Potongan penyimpanan Notes App berubah menjadi tangkapan layar aplikasi. Animasi berulang otomatis selama terlihat dan mengikuti pengaturan jeda. |
| Portfolio | Empat proyek, 14 gambar termasuk dua ilustrasi asli Puzzle Cam, empat sertifikat, dan PDF CV. Galeri detail dipisahkan dari pemilih proyek. |
| Skills | Elips memakai jarak lintasan yang merata, skala dan kecerahan berdasarkan kedalaman. Nama tetap tegak saat ikon berputar. |
| Contact | Informasi langsung dan form berlabel. Pesan status membedakan draf email dari pengiriman. |

## Peta source

- `index.html` memuat konten, tautan, SVG, dialog dan aset.
- `css/tokens.css` mengatur Manrope lokal, warna, ukuran responsif dan preferensi gerak. `layout.css` mengatur susunan bagian. `liquid-glass.css` khusus navigasi. `astro.css` mengatur kartu, animasi dan orbit. `components.css` mengatur portfolio, dialog dan galeri.
- `js/editorial.js` mengelola tema, navigasi dan formulir. `interaction.js` menangani pointer, fisika serta orbit. `astro.js` menangani carousel, history, dialog dan dokumen. `motion.js` mengatur timeline. `favorite-songs.js` menangani Spotify.
- `projects/` berisi demo asli. Dependensi Lucide, pembuat QR dan MediaPipe Tasks Vision 0.10.14 beserta WebAssembly tersedia lokal. Pembuat QR LibTrack memproses kode barang di browser. Lisensi disertakan bersama aset. Logo teknologi berasal dari source awal dan Simple Icons. Manrope disertakan dengan lisensi OFL.

## Pembuka dan partikel

js/intro.js dan css/intro.css mengatur animasi awal, titik cahaya dan meteor. Progres mengikuti tiga tahap (font, kartu, dokumen), bukan ukuran transfer. Klik, gulir atau tekan Escape untuk melewati pembuka. Pause Motion dan reduced motion menonaktifkan efek. Skor Lighthouse pada laporan lama belum diukur ulang setelah perubahan ini.

## Opening Ardhan
Setelah loading, logo SVG Ardhan bergerak ke navbar dan kartu turun dengan ayunan. Klik, gulir atau tekan Escape untuk melewati. Tautan langsung ke bagian tertentu, Pause Motion dan reduced motion melewati pembuka.
