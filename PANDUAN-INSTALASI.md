# Panduan Instalasi — Syahadah & Munaqosah
**Backend: Google Apps Script · Frontend: GitHub Pages**

Aplikasi sekarang terdiri dari dua bagian yang terpisah:

| Bagian | Tempat | Isi |
|---|---|---|
| Backend | Google Apps Script | `Kode.gs` — REST API, data di Google Sheets/Drive |
| Frontend | GitHub Pages | `index.html`, `css/`, `js/` — isi ZIP ini |

Urutan kerja: **A.** perbarui backend → **B.** isi alamat backend ke frontend → **C.** kirim frontend ke GitHub → **D.** uji.

> Data Anda (peserta, nilai, akun, sertifikat) **tidak hilang** dan `setupAppEnvironment()` **tidak perlu dijalankan lagi**. Yang berubah hanya cara aplikasi dibuka: sekarang lewat alamat GitHub Pages, bukan lagi alamat Apps Script atau Blogger.

---

## A. Perbarui Backend (±5 menit)

1. Buka proyek Apps Script lama Anda di https://script.google.com.
2. Buka file **Kode** → hapus semua isinya → tempel seluruh isi `Kode.gs` yang baru → **Simpan**.
3. Hapus file **Index**, **Stylesheet**, dan **JavaScript** dari proyek (ikon ⋮ di samping nama file → Hapus). Ketiganya tidak dipakai lagi.
4. **Deploy → Kelola deployment** → klik ikon pensil → pada *Versi* pilih **Versi baru** → **Deploy**. Alamat `/exec` tetap sama.
   - Pastikan **Execute as: Saya (Me)** dan **Who has access: Anyone**.
   - Kalau belum pernah ada deployment: **Deploy → Deployment baru → Aplikasi web**, lalu isi dua pengaturan di atas.
5. Salin URL yang berakhiran **`/exec`**.
6. Uji: tempel `URL_EXEC?action=ping` di address bar browser. Harus tampil teks seperti `{"success":true,"data":{...}}`.
   - Kalau yang tampil halaman login Google atau halaman HTML: akses belum *Anyone*.
7. **Disarankan:** di editor Apps Script pilih fungsi **`pasangPemicuHangat`** → **Jalankan** → izinkan akses. Ini memanaskan cache tiap 5 menit supaya login pertama setelah sepi tetap cepat.
8. Jika Anda mengedit Google Sheets **langsung** (bukan lewat aplikasi), jalankan fungsi **`segarkanSemuaCache`** sekali agar aplikasi memuat ulang datanya. Hindari mengedit langsung saat aplikasi sedang ramai dipakai.
9. **Untuk WhatsApp dan dokumen resmi:** tambahkan dua file skrip baru. Klik **+** di samping *Berkas* → **Skrip**, beri nama `Notifikasi` dan tempel isi `Notifikasi.gs`; ulangi dengan nama `DocEngine` dan isi `DocEngine.gs`. **Ketiga file (`Kode`, `Notifikasi`, `DocEngine`) wajib ada bersama.**
10. Jalankan **`setupAppEnvironment`** sekali lagi. Ini membuat sheet baru `AntrianNotif`, `BlastWA`, dan `DE_Dokumen`; data lama tidak berubah. Izinkan akses baru yang diminta (Docs, Drive, koneksi eksternal, pemicu).
11. Jalankan **`pasangPemicuNotif`** sekali (pengirim WhatsApp berjalan tiap 1 menit), lalu ulangi langkah 4 (**Deploy → Versi baru**).

## B. Isi Alamat Backend di Frontend

1. Ekstrak ZIP. Hasilnya folder **`syahadah-munaqosah`**.
2. Buka file `js\config.js` dengan Notepad.
3. Ganti `ISI_URL_EXEC_DI_SINI` dengan URL `/exec` tadi (tetap di dalam tanda kutip). Simpan.

```js
const GAS_URL = 'https://script.google.com/macros/s/AKfy.../exec';
```

## C. Kirim Frontend ke GitHub Pages

### C1. Pasang Git
- **Windows:** unduh dari https://git-scm.com/download/win, pasang dengan pengaturan default, lalu buka **PowerShell** dari Start Menu.
- **Mac:** buka Terminal dan ketik `git --version` (macOS menawarkan pemasangan otomatis).
- Cek: `git --version`

### C2. Akun GitHub
Daftar di https://github.com. Username Anda menjadi bagian alamat situs: `username.github.io`.

### C3. Identitas Git (sekali saja)
```bash
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email-akun-github@contoh.com"
```
`user.name` hanya label di riwayat commit (bukan username GitHub).

### C4. Buat repository di GitHub
Tombol **+** → **New repository** → nama misalnya `syahadah-munaqosah` → pilih **Public** → **jangan centang** README/.gitignore/license → **Create repository**. Biarkan halamannya terbuka.

### C5. Masuk ke folder yang BENAR ⚠️

Folder kerja Anda adalah **`syahadah-munaqosah`** hasil ekstrak ZIP, misalnya:

```
C:\Users\NAMA\Documents\syahadah-munaqosah      ← di sinilah git init dijalankan
```

> ⚠️ Windows kadang membuat folder ganda saat ekstrak (`syahadah-munaqosah-frontend\syahadah-munaqosah\`). Masuklah sampai folder yang **langsung berisi `index.html`**. Jangan masuk lebih dalam, jangan naik satu level.

Cara cepat di Windows: buka folder itu di File Explorer → klik address bar → ketik `powershell` → Enter.

**Gerbang wajib — cek isi folder sebelum `git init`:**
```powershell
dir
```
(Mac/Linux/Git Bash: `ls -la`)

Harus terlihat: **`index.html`**, folder **`css`**, folder **`js`**, `README.md`, `PANDUAN-INSTALASI.md`.
Jika yang terlihat justru folder `syahadah-munaqosah` atau lainnya, Anda berada satu level terlalu tinggi — masuk dulu ke dalamnya. **Jangan lanjut sebelum `index.html` terlihat.**

### C6. Inisialisasi dan push (satu per satu)
```bash
git init
git add .
git commit -m "Upload pertama"
```
Perhatikan **titik** setelah `git add`. `git add .` tidak menampilkan apa-apa kalau berhasil.

```bash
git branch -M main
git remote add origin https://github.com/USERNAME/syahadah-munaqosah.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub Anda.

Saat diminta **Username**, isi username GitHub. Saat diminta **Password**, isi **Personal Access Token** (bukan password akun). Saat mengetik atau menempel token, **layar tampak kosong — itu normal**. Tekan Enter.

Sukses jika muncul `Writing objects: 100%` dan `* [new branch] main -> main`.

### C7. Membuat Personal Access Token (jika diminta)
1. Buka https://github.com/settings/tokens → **Generate new token** → **Generate new token (classic)**.
2. Note: `git-push-token`. Expiration: `90 days`. Centang **repo**.
3. **Generate token**, lalu salin token `ghp_...` (hanya tampil sekali — simpan di Notepad).
4. Jalankan lagi `git push -u origin main` dan tempel token sebagai password.

Alternatif tanpa token manual: **GitHub Desktop** (https://desktop.github.com) → Add Local Repository → pilih folder `syahadah-munaqosah` → Publish repository.

### C8. Cek repo dan aktifkan Pages
1. Buka `https://github.com/USERNAME/syahadah-munaqosah`. Pastikan `index.html` ada di root, ada folder `css/` dan `js/`, dan **tidak ada** file `.gs`.
2. **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main** dan **/ (root)** → **Save**.
3. Tunggu 1–2 menit. Situs Anda: `https://USERNAME.github.io/syahadah-munaqosah/`.
4. Jika ada kotak **Enforce HTTPS**, centang.

## D. Uji
1. Buka alamat situs. **Beranda** dan **Jadwal** harus tampil.
2. **Masuk** memakai akun Panitia Pusat. Jika sandi lupa, jalankan `resetAksesDarurat()` di editor Apps Script.
3. Coba tambah satu peserta lalu cek Google Sheets.
4. Untuk melihat kecepatan: tekan **F12 → Console** (aktifkan level *Verbose*). Setiap permintaan mencetak waktu total, waktu server, dan berapa kali Sheets dibaca atau ditulis.
5. Jika ada masalah: kirim tangkapan layar Console tersebut.

## E. Memperbarui Aplikasi di Kemudian Hari
- **Frontend** (dari folder `syahadah-munaqosah`):
  ```bash
  git add .
  git commit -m "Deskripsi singkat perubahan"
  git push
  ```
  **Naikkan nomor `VERSI` di `sw.js`** (mis. `sm-v1` → `sm-v2`) setiap kali mengubah file frontend, supaya perangkat pengguna ikut memperbarui. Tunggu 1–2 menit, lalu **Ctrl+Shift+R** (hard refresh).
- **Backend:** tempel `Kode.gs` baru, lalu **Deploy → Kelola deployment → pensil → Versi baru → Deploy**.

## F. WhatsApp (Fonnte)
1. Masuk ke https://fonnte.com → **Device** → tambah perangkat → pindai QR dengan WhatsApp. Disarankan nomor khusus lembaga, bukan nomor pribadi.
2. Salin **token perangkat** (bukan token akun) dari halaman Device.
3. Di aplikasi: menu **Notifikasi** → centang *Aktifkan* → tempel token → pilih kejadian → **Simpan**. Token disimpan di Script Properties dan hanya tampil tersamar.
4. Kirim **pesan uji** ke nomor Anda sendiri. Berhasil jika WhatsApp masuk.
5. Pesan masuk antrean dan dikirim oleh pemicu tiap 1 menit dengan jeda acak 3–8 detik. Statusnya terlihat di tabel *Antrian terakhir*.

Kejadian bawaan: pendaftaran diterima (aktif), pembayaran lunas (aktif), sertifikat terbit (aktif), dan nilai tersedia (**mati**; nyalakan hanya setelah tanggal pengumuman resmi). Menu juga punya *Pengumuman (Blast)* sesuai kecamatan, jenis, atau status bayar, maksimal 500 penerima.

> Gunakan blast seperlunya karena WhatsApp dapat memblokir nomor yang mengirim pesan massal. Paket Fonnte berbayar. Belum ada fitur berhenti berlangganan (opt-out) otomatis.

## G. Dokumen Resmi (Kop Surat, Tanda Tangan, Sertifikat)
1. Menu **Pengaturan**: isi nama penandatangan dan jabatan. Menu **Dokumen → Identitas**: alamat lembaga, kota, NIP, dan **Alamat aplikasi** (URL GitHub Pages, misalnya `https://username.github.io/syahadah-munaqosah`) → **Simpan Identitas**.
2. Unggah **logo** dan **spesimen tanda tangan** (PNG latar transparan paling baik; otomatis diperkecil). File disimpan privat di Google Drive dan tidak pernah ditampilkan di aplikasi.
3. Atur **PIN penandatangan** (6 angka). PIN diminta setiap menerbitkan atau menarik dokumen. Salah 5 kali: terkunci 15 menit.
4. Tekan **Buat template bawaan**. Template sertifikat (2 sisi) dan surat dibuat di Google Drive (folder *Berkas → Template*).
5. Cek tata letak: di editor Apps Script jalankan **`ujiDokumenDasar`**, lalu buka tautan PDF contoh di log. Jika perlu, desain ulang template di Google Docs dengan akun pemilik proyek. Jangan hapus penanda `{{...}}`. Penanda gambar (`{{LOGO}}`, `{{TTD_1}}`, `{{QR_1}}`) harus berdiri sendiri dalam satu paragraf.
6. **Sertifikat:** menu *Sertifikat* → pilih peserta lulus → **Terbitkan PDF Resmi** → masukkan PIN. Peserta dapat mengunduhnya di halaman Sertifikat, dan WhatsApp terkirim jika aktif.
7. **Surat:** menu *Dokumen → Surat Resmi* → isi → **Terbitkan**. Nomor otomatis berbentuk `001/SK/LPPTKA-BKPRMI/<bulan romawi>/<tahun>`, dan PDF langsung terunduh.
8. **Verifikasi:** QR pada dokumen membuka `…/?v=KODE` yang menampilkan *DOKUMEN SAH* atau *DOKUMEN TELAH DITARIK*. Dokumen yang ditarik tidak lagi sah.

Penanda yang tersedia: `NAMA`, `NO_PESERTA`, `UNIT`, `KECAMATAN`, `KEGIATAN`, `PREDIKAT`, `RATA`, `TOTAL`, `NOMOR`, `TANGGAL`, `KOTA`, `INSTITUSI_NAMA`, `INSTITUSI_ALAMAT`, `NAMA_PEJABAT_1`, `JABATAN_1`, `NIP_1`, `URL_VERIFIKASI`, `PERIHAL`, `TUJUAN`, `ISI`, `LAMPIRAN`. Pengubah: `|kapital`, `|kecil`, `|judul`, `|bawaan:-`, `|ribuan`, `|rupiah`, `|tanggal:d MMMM yyyy`. Baris tabel yang memuat `{{KATEGORI}}` digandakan otomatis per kategori nilai.

## H. Memasang sebagai Aplikasi (PWA)
- **Android/Chrome atau Windows/Edge:** buka situs → tekan tombol **Pasang** di bagian atas (atau menu ⋮ → *Instal aplikasi*).
- **iPhone/iPad (Safari):** tombol Bagikan → **Tambah ke Layar Utama**.
- Cek di laptop: **F12 → Application → Manifest** dan **Service Workers** harus berstatus aktif.
- Tampilan dasar dibuka dari cache sehingga cepat. Data tetap diambil dari server, jadi login dan simpan data memerlukan internet.

## I. Troubleshooting

| Yang terlihat | Penyebab | Solusi |
|---|---|---|
| Halaman 404 di GitHub Pages | `index.html` tidak di root repo (salah folder saat `git init`) | Masuk ke folder yang berisi `index.html`, `git init`, `git add .`, `git commit`, `git branch -M main`, `git remote add origin ...`, `git push -u origin main --force` (menimpa isi repo yang salah) |
| Halaman tanpa warna/tata letak | Folder `css/` dan `js/` tidak ikut | Pastikan struktur folder utuh; jangan upload lewat tombol "Upload files" di web GitHub |
| "Alamat server belum diisi" | `GAS_URL` belum diganti | Isi `js/config.js`, lalu add, commit, push |
| "Server tidak mengembalikan JSON" | Deployment belum *Anyone* atau belum versi baru | Ulangi bagian A langkah 4 |
| "Gagal terhubung ke server" | Internet putus atau URL salah | Cek koneksi dan URL `/exec` |
| `fatal: not a git repository` | Belum `git init` atau salah folder | `dir`, pastikan `index.html` terlihat, lalu `git init` |
| `remote origin already exists` | Sudah pernah disambungkan | Lewati, lanjut `git push` |
| `Password authentication is not supported` | GitHub menolak password akun | Buat token (C7) |
| `Updates were rejected because the remote contains work` | Repo GitHub berisi file yang tidak ada di lokal | `git pull --rebase origin main`, lalu `git push` |
| `LF will be replaced by CRLF` | Warning perbedaan format baris | Abaikan |
| Situs tampil versi lama | Cache browser | Ctrl+Shift+R atau jendela Incognito |
| Pesan WhatsApp berstatus *Gagal* (token/perangkat) | Token salah atau perangkat Fonnte terputus | Sambungkan ulang perangkat di Fonnte, simpan token baru di menu Notifikasi |
| Pesan WhatsApp tetap *Antri* | Pemicu belum dipasang | Jalankan `pasangPemicuNotif` di editor Apps Script |
| "Template belum dibuat" | Template bawaan belum dibuat | Menu Dokumen → Buat template bawaan |
| "Isi alamat aplikasi…" | URL GitHub Pages belum diisi | Menu Dokumen → Identitas Dokumen |
| QR tidak muncul di PDF | Layanan QR tidak terjangkau saat itu | Dokumen tetap terbit dengan tautan verifikasi tertulis; tarik lalu terbitkan ulang bila perlu |
| "PIN terkunci" | Salah 5 kali | Tunggu 15 menit |
| Sertifikat melebar ke halaman kedua | Ukuran huruf atau gambar di template terlalu besar | Perkecil di template Google Docs |

## J. Catatan Keamanan
- Isi repository publik hanya HTML/CSS/JS dan alamat API. Tidak ada kata sandi atau kunci rahasia di dalamnya.
- Rahasia sesi, ID spreadsheet, dan hash sandi tetap di Apps Script (Script Properties dan Google Sheets). Jangan bagikan spreadsheet database.
- **Personal Access Token GitHub bersifat rahasia.** Jangan dibagikan atau ditempel di repo.
- Blogger/iframe tidak dipakai lagi. Pasang alamat GitHub Pages sebagai tautan di Blogger jika masih diperlukan.
