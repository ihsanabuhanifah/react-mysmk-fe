// Aturan Nilai Akhir (exam_result) di halaman Penilaian.
//
// Skor ujian tersimpan sebagai riwayat percobaan di kolom `exam`, mis. "[58,82]":
//   58 = percobaan pertama, 82 = hasil remedial.
// Aturan pengambilan nilai akhir (disepakati):
//   - pakai skor TERAKHIR;
//   - bila ada remedial (lebih dari 1 percobaan), nilai remedial dibatasi maksimal KKM,
//     dan nilai akhir tidak lebih rendah dari skor percobaan pertama;
//   - disimpan dengan 2 desimal (kolom exam_result DECIMAL(5,2)).
export const KKM = 75;

const ESSAY_BELUM_DINILAI = "belum diberikan point";

const bulat2 = (n) => Math.round(Number(n) * 100) / 100;

export function riwayatSkor(item) {
  try {
    const r = typeof item?.exam === "string" ? JSON.parse(item.exam) : item?.exam;
    return Array.isArray(r) ? r.map(Number).filter((n) => Number.isFinite(n)) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Nilai Akhir sudah diisi guru?
 * exam_result default-nya 0 saat baris nilai dibuat, jadi 0 saja tidak berarti "diisi".
 * is_lulus hanya diisi saat guru menyimpan Nilai Akhir -> dipakai sebagai penanda.
 */
export const nilaiAkhirTerisi = (item) =>
  (item?.is_lulus !== null && item?.is_lulus !== undefined) || Number(item?.exam_result) > 0;

/** Hitung nilai akhir dari skor ujian. Mengembalikan { nilai } atau { alasan } bila belum bisa. */
export function hitungNilaiAkhir(item) {
  if (item?.status !== "finish") return { alasan: "belum selesai mengerjakan" };
  if (String(item?.keterangan || "").includes(ESSAY_BELUM_DINILAI)) return { alasan: "essay belum dinilai" };
  const r = riwayatSkor(item);
  if (!r.length) return { alasan: "belum ada skor" };
  const terakhir = r[r.length - 1];
  const nilai = r.length > 1 ? Math.max(r[0], Math.min(terakhir, KKM)) : terakhir;
  return { nilai: bulat2(Math.min(Math.max(nilai, 0), 100)) };
}
