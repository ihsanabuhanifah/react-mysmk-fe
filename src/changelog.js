// Riwayat versi MySMK — ditampilkan saat label versi di bar atas diklik.
//
// Cara menambah rilis baru:
//   1. Naikkan versi:  npm version patch --no-git-tag-version   (1.0.1 -> 1.0.2)
//   2. Tambahkan entri BARU DI PALING ATAS daftar ini, dengan "versi" = versi di package.json.
//   3. Tulis untuk guru/admin (apa yang berubah bagi mereka), bukan istilah teknis.
//      Perubahan internal (deploy, refactor) tidak perlu dicatat di sini.
//
// jenis: "baru" (fitur baru) | "perbaikan" (bug diperbaiki) | "peningkatan" (yang sudah ada jadi lebih baik)

const changelog = [
  {
    versi: "1.2.0",
    tanggal: "2026-12-01",
    judul: "Tampilan baru bertema hijau, ramah HP, dan menu siswa diperbarui",
    perubahan: [
      { jenis: "baru", teks: "Tampilan baru bertema hijau sesuai logo, dengan logo MySMK baru di halaman login, beranda, serta menu guru, wali, dan siswa." },
      { jenis: "baru", teks: "Menu siswa: Dashboard berisi ringkasan ujian, nilai, dan jurnal. Halaman Ujian, Hasil Ujian, Rapor (detail kini terbuka dalam jendela), Jurnal PKL, dan Profil juga diperbarui." },
      { jenis: "baru", teks: "Di HP, ketuk salah satu baris tabel untuk melihat seluruh isinya beserta tombol aksi (Edit, Hapus, Penilaian, dan lainnya), tanpa perlu menggeser tabel ke samping." },
      { jenis: "baru", teks: "Daftar Siswa: tombol \"Pindah Sekolah\" untuk mencatat siswa yang pindah ke sekolah lain langsung dari daftar." },
      { jenis: "peningkatan", teks: "Analisis Ujian: tampilan rapi di HP, grafik diganti batang yang mudah dibaca, dan kunci jawaban ditandai pada sebaran pilihan. Soal PG Kompleks dan Benar/Salah Majemuk kini juga punya analisis." },
      { jenis: "peningkatan", teks: "Penilaian di HP: tombol tersusun rapi di atas, dan Log Aktivitas Ujian dibuka lewat tombol." },
      { jenis: "peningkatan", teks: "Tombol dan filter di semua halaman kini seragam dan tidak lagi memanjang. Tiap tombol aksi punya ikon dan warna sendiri." },
      { jenis: "peningkatan", teks: "Halaman ujian siswa lebih nyaman dikerjakan di HP." },
      { jenis: "peningkatan", teks: "Aplikasi lebih cepat dibuka, dan koneksi langsung saat ujian lebih stabil." },
      { jenis: "perbaikan", teks: "Penilaian: jawaban siswa yang baru masuk (termasuk essay) langsung tampil, tidak tertahan berjam-jam." },
      { jenis: "perbaikan", teks: "Bank soal: halaman tidak lagi macet (\"Page Unresponsive\") saat membaca teks dari gambar soal." },
      { jenis: "perbaikan", teks: "Menu siswa: profil tidak lagi kosong bila tanggal lahir belum diisi, dan status Ujian Dibuka/Ditutup di Hasil Ujian tampil benar." },
    ],
  },
  {
    versi: "1.1.0",
    tanggal: "2026-11-30",
    judul: "Menu Kepala Sekolah, nilai akhir otomatis, dan edit rumus",
    perubahan: [
      { jenis: "baru", teks: "Menu Kepala Sekolah: ringkasan asesmen, kesiapan ujian per kelas, pelaksanaan ujian, hasil asesmen, nilai siswa (peringkat tertinggi & perlu perhatian), dan kinerja guru." },
      { jenis: "baru", teks: "Penilaian: tombol \"Ambil Nilai Ujian\" untuk mengisi Nilai Akhir yang masih kosong dari skor ujian (nilai remedial maksimal KKM). Nilai baru tersimpan setelah klik \"Perbaharui Nilai\"." },
      { jenis: "baru", teks: "Bank soal: rumus (LaTeX) yang sudah dibuat bisa diklik untuk diedit, lengkap dengan pratinjau. Tombol rumus (fx) membuka jendela yang sama." },
      { jenis: "perbaikan", teks: "Form edit & salin ujian: pengaturan ujian bertingkat sekarang bisa diubah, dan salinan ujian tidak lagi membawa urutan yang sama dengan aslinya." },
      { jenis: "perbaikan", teks: "Penilaian: Nilai Akhir 0 yang disimpan guru tampil 0 (tidak lagi terlihat kosong), dan nilai desimal seperti 87,5 bisa diketik." },
      { jenis: "perbaikan", teks: "Dashboard guru: jumlah \"ujian berjalan\" tidak lagi meleset 7 jam." },
      { jenis: "peningkatan", teks: "Unggah dan hapus file (gambar soal, lampiran jawaban, foto profil) kini wajib login dan lebih aman." },
      { jenis: "peningkatan", teks: "Menu Absensi Guru disembunyikan karena absensi guru sudah memakai mesin fingerprint." },
    ],
  },
  {
    versi: "1.0.1",
    tanggal: "2026-11-30",
    judul: "Awal riwayat versi",
    perubahan: [
      { jenis: "baru", teks: "Form ujian: centang semua soal di satu halaman sekaligus, tombol \"Pilih semua\" untuk seluruh soal hasil pencarian, dan \"Hapus semua\" pada soal yang dipilih." },
      { jenis: "baru", teks: "Bank soal: pilih tipe soal dulu, lalu tempel gambar soal (Ctrl+V). Soal terisi sesuai tipe: Pilihan Ganda, Multi Pilihan, True/False, Multi True False, Essay, dan Live Coding, lengkap dengan contoh format." },
      { jenis: "baru", teks: "Versi aplikasi tampil di bar atas; klik untuk melihat riwayat perubahan ini." },
      { jenis: "perbaikan", teks: "Waktu mulai dan selesai ujian tidak lagi bergeser 7 jam setelah disimpan." },
      { jenis: "perbaikan", teks: "Penilaian Multi Pilihan: jawaban siswa yang benar tidak lagi ditandai salah, dan keterangan ikon (✓ / ✗) lebih jelas." },
      { jenis: "perbaikan", teks: "Halaman Ujian Hari Ini, Ujian Berjalan, dan Assesmen tidak lagi berkedip saat dibuka." },
      { jenis: "peningkatan", teks: "Form tambah soal terbuka lebih cepat dan tampilannya lebih rapi (langkah 1–3)." },
      { jenis: "peningkatan", teks: "Panel filter menutup otomatis setelah tombol Filter diklik." },
      { jenis: "peningkatan", teks: "Tombol Refresh menampilkan tanda memuat, dan hanya tabel yang dimuat ulang." },
    ],
  },
];

export default changelog;
