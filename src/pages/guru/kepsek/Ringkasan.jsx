import React from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  MdAssignment,
  MdClass,
  MdTimer,
  MdRateReview,
  MdTrendingDown,
  MdErrorOutline,
  MdWarningAmber,
  MdInfoOutline,
  MdCheckCircle,
  MdChevronRight,
  MdReplay,
} from "react-icons/md";
import { HalamanKepsek, Stat, Kartu, Kosong, StatusUjian, formatJadwal, selisihHari, namaJenis } from "./ui";
import { GrafikKelas } from "./grafik";

const TINGKAT = {
  kritis: { ikon: <MdErrorOutline />, kelas: "border-red-200 bg-red-50", warna: "text-red-600", label: "Penting" },
  perhatian: { ikon: <MdWarningAmber />, kelas: "border-orange-200 bg-orange-50", warna: "text-orange-600", label: "Perhatian" },
  info: { ikon: <MdInfoOutline />, kelas: "border-blue-200 bg-blue-50", warna: "text-blue-600", label: "Info" },
};

// Satu baris per jenis masalah; rinciannya tampil sebagai label kecil
function daftarTindakan(data) {
  const out = [];
  const jenis = namaJenis(data.jenis);
  const semua = data.kelas.flatMap((k) => k.ujian);
  const label = (u) => `${u.mapel} · ${u.nama_kelas}`;

  const tanpaUjian = data.kelas.filter((k) => k.siswa && k.jumlah_ujian === 0);
  if (tanpaUjian.length)
    out.push({ tingkat: "kritis", teks: `${tanpaUjian.length} kelas belum punya ujian ${jenis}`, detail: tanpaUjian.map((k) => k.nama_kelas), ke: "kesiapan" });

  const tanpaSoal = semua.filter((u) => u.jumlah_soal === 0);
  if (tanpaSoal.length)
    out.push({ tingkat: "kritis", teks: `${tanpaSoal.length} ujian belum berisi soal`, detail: tanpaSoal.map((u) => `${label(u)} (${u.guru})`), ke: "kesiapan" });

  const draftDekat = semua.filter((u) => u.status === "draft" && u.mulai && u.waktu !== "lewat" && selisihHari(data.sekarang, u.mulai) <= 3);
  if (draftDekat.length)
    out.push({ tingkat: "perhatian", teks: `${draftDekat.length} ujian masih draft, padahal dijadwalkan dalam 3 hari`, detail: draftDekat.map(label), ke: "kesiapan" });

  const belumDinilai = semua.filter((u) => u.belum_dinilai > 0);
  if (belumDinilai.length)
    out.push({
      tingkat: "perhatian",
      teks: `${belumDinilai.reduce((a, u) => a + u.belum_dinilai, 0)} jawaban essay belum dinilai`,
      detail: belumDinilai.map((u) => `${label(u)} (${u.belum_dinilai})`),
      ke: "pelaksanaan",
    });

  if (data.ringkasan.perlu_remedial)
    out.push({
      tingkat: "perhatian",
      teks: `${data.ringkasan.perlu_remedial} nilai di bawah KKM belum diberi remedial`,
      detail: data.hasilMapel.filter((m) => m.perlu_remedial > 0).map((m) => `${m.mapel} (${m.perlu_remedial})`),
      ke: "hasil",
    });

  if (data.perhatian.length)
    out.push({ tingkat: "info", teks: `${data.perhatian.length} siswa di bawah KKM pada 2 ujian atau lebih`, detail: [], ke: "siswa" });
  return out;
}

export default function Ringkasan() {
  const navigate = useNavigate();
  const ke = (sub) => navigate(`/guru/kepsek/${sub}`);
  return (
    <HalamanKepsek judul="Ringkasan" deskripsi="Gambaran pelaksanaan asesmen dan hal yang perlu ditindaklanjuti.">
      {(data) => {
        const r = data.ringkasan;
        const tindakan = daftarTindakan(data);
        const terdekat = data.kelas
          .flatMap((k) => k.ujian)
          .filter((u) => u.mulai && u.waktu !== "lewat")
          .sort((a, b) => a.mulai.localeCompare(b.mulai))
          .slice(0, 6);
        return (
          <>
            <section className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              <Stat icon={<MdAssignment />} label={`Ujian ${namaJenis(data.jenis)}`} value={r.ujian} sub={`${r.dibuka} dibuka · ${r.draft} draft`} aksen="blue" onClick={() => ke("kesiapan")} />
              <Stat icon={<MdClass />} label="Kelas tanpa ujian" value={r.kelas_tanpa_ujian} sub={`dari ${r.kelas_aktif} kelas aktif`} aksen={r.kelas_tanpa_ujian ? "red" : "green"} onClick={() => ke("kesiapan")} />
              <Stat icon={<MdTimer />} label="Ujian hari ini" value={r.hari_ini} sub={`${r.berjalan} sedang berjalan`} aksen="orange" onClick={() => ke("pelaksanaan")} />
              <Stat icon={<MdRateReview />} label="Belum dinilai" value={r.belum_dinilai} sub="jawaban essay / live coding" aksen={r.belum_dinilai ? "red" : "green"} onClick={() => ke("pelaksanaan")} />
              <Stat icon={<MdTrendingDown />} label="Di bawah KKM" value={r.bawah_kkm} sub={`dari ${r.dinilai} nilai · rata-rata ${r.rata_rata ?? "–"}`} aksen="purple" onClick={() => ke("hasil")} />
              <Stat icon={<MdReplay />} label="Remedial" value={r.remedial} sub={`${r.remedial_selesai} selesai · ${r.perlu_remedial} belum diberi`} aksen="teal" onClick={() => ke("hasil")} />
            </section>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
              <Kartu className="xl:col-span-3" judul="Perlu tindakan" deskripsi="Diurutkan dari yang paling penting.">
                {tindakan.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                    <MdCheckCircle className="h-5 w-5" /> Tidak ada yang perlu ditindaklanjuti saat ini.
                  </div>
                ) : (
                  <ul className="m-0 list-none space-y-3 p-0">
                    {tindakan.map((t, i) => {
                      const g = TINGKAT[t.tingkat];
                      return (
                        <li key={i}>
                          <button
                            type="button"
                            onClick={() => ke(t.ke)}
                            className={clsx("flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition hover:shadow-sm", g.kelas)}
                          >
                            <span className={clsx("mt-0.5 text-xl", g.warna)}>{g.ikon}</span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-800">{t.teks}</span>
                                <span className={clsx("rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold", g.warna)}>{g.label}</span>
                              </span>
                              {t.detail.length > 0 && (
                                <span className="mt-2 flex flex-wrap gap-1.5">
                                  {t.detail.slice(0, 6).map((d) => (
                                    <span key={d} className="rounded-md border border-white bg-white/80 px-2 py-0.5 text-xs text-gray-700">{d}</span>
                                  ))}
                                  {t.detail.length > 6 && <span className="px-1 py-0.5 text-xs text-gray-500">+{t.detail.length - 6} lainnya</span>}
                                </span>
                              )}
                            </span>
                            <MdChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Kartu>

              <Kartu className="xl:col-span-2" judul="Jadwal ujian terdekat">
                {terdekat.length === 0 ? (
                  <Kosong teks="Tidak ada ujian terjadwal." />
                ) : (
                  <ol className="m-0 list-none space-y-3 p-0">
                    {terdekat.map((u) => (
                      <li key={u.id} className="flex items-start gap-3">
                        <div className="w-16 shrink-0 rounded-lg bg-teal-50 px-1 py-1.5 text-center">
                          <p className="m-0 text-[11px] font-semibold uppercase text-teal-700">{formatJadwal(u.mulai).split(" · ")[0].split(", ").pop()}</p>
                          <p className="m-0 text-sm font-bold text-teal-800">{formatJadwal(u.mulai).split(" · ")[1]}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="m-0 truncate font-semibold text-gray-800">{u.mapel}</p>
                          <p className="m-0 truncate text-xs text-gray-500">
                            {u.nama_kelas} · {u.guru}
                          </p>
                        </div>
                        <StatusUjian status={u.status} />
                      </li>
                    ))}
                  </ol>
                )}
              </Kartu>
            </div>

            <Kartu judul="Ujian per kelas" deskripsi="Jumlah ujian yang sudah dibuat untuk setiap kelas aktif." aksi={
              <button type="button" onClick={() => ke("kesiapan")} className="text-sm font-semibold text-teal-700 hover:underline">
                Lihat detail
              </button>
            }>
              <GrafikKelas kelas={data.kelas} />
            </Kartu>
          </>
        );
      }}
    </HalamanKepsek>
  );
}
