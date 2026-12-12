# Syahadah & Munaqosah — Frontend

Portal pendaftaran, penilaian, dan sertifikat Syahadah & Munaqosah LPPTKA BKPRMI Kota Tarakan.
Frontend statis (HTML/CSS/JS) untuk GitHub Pages. Backend: Google Apps Script (`Kode.gs`, tidak ada di folder ini).

- `index.html` — halaman tunggal (SPA)
- `css/style.css` — gaya
- `js/config.js` — **isi `GAS_URL` dengan URL /exec Apps Script**
- `js/api.js` — klien REST ke backend
- `js/app.js` — logika aplikasi
- `manifest.json`, `sw.js`, `icon-*.png` — PWA (bisa dipasang ke layar utama)

Menu panitia: Dokumen (kop surat, tanda tangan, sertifikat resmi ber-QR) dan Notifikasi (WhatsApp via Fonnte).

Langkah lengkap: lihat `PANDUAN-INSTALASI.md`.
