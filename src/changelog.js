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
