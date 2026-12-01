import { lazy } from "react";

// React.lazy yang tahan deploy baru.
// Setelah deploy, tab yang sudah terbuka masih memakai daftar file versi lama. Bila file halaman
// itu sudah tidak ada di server, import() gagal (ChunkLoadError) dan halaman menjadi kosong.
// Di sini halaman dimuat ulang sekali agar mengambil versi terbaru. Penanda di sessionStorage
// mencegah refresh berulang bila servernya memang sedang bermasalah.
const KUNCI = "mysmk_muat_ulang_chunk";

const gagalMuatChunk = (err) =>
  err?.name === "ChunkLoadError" || /Loading (CSS )?chunk [\w-]+ failed/i.test(String(err?.message || ""));

export default function lazyAman(muat) {
  return lazy(() =>
    muat().then(
      (modul) => {
        try {
          sessionStorage.removeItem(KUNCI);
        } catch (e) {}
        return modul;
      },
      (err) => {
        let sudah = false;
        try {
          sudah = Date.now() - Number(sessionStorage.getItem(KUNCI) || 0) < 30000;
          if (!sudah) sessionStorage.setItem(KUNCI, String(Date.now()));
        } catch (e) {
          sudah = true; // tanpa sessionStorage jangan berisiko refresh berulang
        }
        if (gagalMuatChunk(err) && !sudah) {
          window.location.reload();
          return new Promise(() => {}); // tunggu reload, jangan tampilkan error
        }
        throw err;
      },
    ),
  );
}
