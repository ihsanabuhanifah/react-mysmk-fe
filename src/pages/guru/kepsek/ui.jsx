// Komponen & data bersama untuk menu Kepala Sekolah
import React from "react";
import clsx from "clsx";
import { useQuery } from "react-query";
import { useSearchParams } from "react-router-dom";
import { MdRefresh } from "react-icons/md";
import { getDashboardKepsek } from "../../../api/guru/dashboard";
import LayoutPage from "../../../module/layoutPage";

// Palet grafik (divalidasi: aman untuk buta warna; kontras rendah ditebus legenda + tabel)
export const C = {
  dibuka: "#257de0",
  draft: "#84b9f3",
  selesai: "#00b894",
  mengerjakan: "#f47230",
  belum: "#e3e3e3",
  nilai: "#257de0",
  kritis: "#dc3c3d",
  grid: "#eeeeee",
  teks: "#191919",
  teks2: "#666666",
};
export const sumbu = { fontSize: 12, fill: C.teks2 };

const NAMA_JENIS = { pas: "PAS", pts: "PTS", us: "Ujian Sekolah", harian: "Harian", tugas: "Tugas", projek: "Projek" };
export const namaJenis = (j) => NAMA_JENIS[j] || String(j || "").toUpperCase();

// "2026-12-02 13:10" (jam dinding WIB) -> "Rab, 2 Des · 13.10"
export const formatJadwal = (s) => {
  if (!s) return "-";
  const [tgl, jam] = s.split(" ");
  const d = new Date(`${tgl}T00:00:00`);
  return `${d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })} · ${jam.replace(":", ".")}`;
};
export const formatTanggal = (tgl) =>
  tgl ? new Date(`${tgl.slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

// Selisih hari kalender antara dua "YYYY-MM-DD ..."
export const selisihHari = (dari, ke) =>
  Math.round((new Date(`${ke.slice(0, 10)}T00:00:00`) - new Date(`${dari.slice(0, 10)}T00:00:00`)) / 86400000);

const KUNCI = { jenis: "kepsek_jenis", ta: "kepsek_ta" };
const baca = (k) => {
  try {
    return sessionStorage.getItem(KUNCI[k]);
  } catch (e) {
    return null;
  }
};
const simpan = (k, v) => {
  try {
    if (v) sessionStorage.setItem(KUNCI[k], v);
    else sessionStorage.removeItem(KUNCI[k]);
  } catch (e) {
    /* abaikan */
  }
};

/** Data menu Kepala Sekolah; jenis asesmen (?jenis=) & tahun ajaran (?ta=) diingat selama sesi. */
export function useKepsek() {
  const [params, setParams] = useSearchParams();
  const jenis = params.get("jenis") || baca("jenis") || null;
  const ta = params.get("ta") || baca("ta") || null;
  const query = useQuery(
    ["guru/kepsek", ta, jenis],
    () => getDashboardKepsek({ ...(jenis ? { jenis } : {}), ...(ta ? { ta_id: ta } : {}) }),
    { refetchOnWindowFocus: false, staleTime: 60 * 1000, keepPreviousData: true, select: (r) => r.data?.data }
  );
  const pilihJenis = (j) => {
    simpan("jenis", j);
    setParams({ ...(ta ? { ta } : {}), jenis: j });
  };
  // Ganti TA: jenis direset karena tiap TA punya daftar jenis sendiri
  const pilihTa = (t) => {
    simpan("ta", t);
    simpan("jenis", null);
    setParams(t ? { ta: t } : {});
  };
  return { ...query, pilihJenis, pilihTa };
}

/** Kerangka halaman: judul, deskripsi, pilihan jenis asesmen, tombol muat ulang. */
export function HalamanKepsek({ judul, deskripsi, children }) {
  const { data, isLoading, isFetching, isError, error, refetch, pilihJenis, pilihTa } = useKepsek();
  return (
    <LayoutPage title={judul} isLoading={isLoading}>
      <div className="mx-auto max-w-7xl space-y-5 pb-10">
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            {deskripsi && <p className="m-0 text-sm text-gray-600">{deskripsi}</p>}
            {data && (
              <p className="m-0 mt-0.5 text-xs text-gray-400">
                Tahun ajaran {data.ta?.nama_tahun_ajaran} · KKM {data.kkm} · data per {formatJadwal(data.sekarang)} WIB
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data?.taTersedia?.length > 0 && (
              <select
                value={String(data.ta?.id || "")}
                onChange={(e) => pilihTa(e.target.value)}
                title="Tahun ajaran"
                className="h-8 rounded-full border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700"
              >
                {data.taTersedia.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    TA {t.nama}
                  </option>
                ))}
              </select>
            )}
            {data?.jenisTersedia?.map((j) => (
              <button
                key={j.jenis}
                type="button"
                onClick={() => pilihJenis(j.jenis)}
                className={clsx(
                  "rounded-full border px-3 py-1 text-sm font-semibold transition",
                  j.jenis === data.jenis
                    ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                    : "border-gray-300 bg-white text-gray-600 hover:border-teal-500 hover:text-teal-700"
                )}
              >
                {namaJenis(j.jenis)} <span className="font-normal opacity-75">{j.jumlah}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Muat ulang data"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-600 hover:text-teal-700 disabled:opacity-60"
            >
              <MdRefresh className={clsx("h-4 w-4", { "animate-spin": isFetching })} />
            </button>
          </div>
        </div>

        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error?.response?.status === 403 ? "Menu ini khusus Kepala Sekolah." : "Gagal memuat data. Coba muat ulang."}
          </div>
        )}
        {data && children(data)}
      </div>
    </LayoutPage>
  );
}

const AKSEN = {
  teal: { chip: "bg-teal-100 text-teal-700", angka: "text-teal-700", garis: "bg-teal-500" },
  blue: { chip: "bg-blue-100 text-blue-700", angka: "text-blue-700", garis: "bg-blue-500" },
  orange: { chip: "bg-orange-100 text-orange-700", angka: "text-orange-700", garis: "bg-orange-500" },
  red: { chip: "bg-red-100 text-red-700", angka: "text-red-600", garis: "bg-red-500" },
  green: { chip: "bg-green-100 text-green-700", angka: "text-green-700", garis: "bg-green-500" },
  purple: { chip: "bg-purple-100 text-purple-700", angka: "text-purple-700", garis: "bg-purple-500" },
  gray: { chip: "bg-gray-100 text-gray-600", angka: "text-gray-800", garis: "bg-gray-400" },
};

export function Stat({ icon, label, value, sub, aksen = "teal", onClick }) {
  const a = AKSEN[aksen] || AKSEN.teal;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={clsx(
        "relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm",
        onClick && "transition hover:-translate-y-0.5 hover:shadow-md"
      )}
    >
      <span className={clsx("absolute inset-x-0 top-0 h-1", a.garis)} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 text-sm font-medium text-gray-500">{label}</p>
          <p className={clsx("m-0 mt-2 text-3xl font-bold leading-none", a.angka)}>{value}</p>
        </div>
        <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl", a.chip)}>{icon}</span>
      </div>
      {sub && <p className="m-0 mt-3 text-xs text-gray-500">{sub}</p>}
    </Tag>
  );
}

export function Kartu({ judul, deskripsi, aksi, children, className }) {
  return (
    <section className={clsx("rounded-2xl border border-gray-200 bg-white p-5 shadow-sm", className)}>
      {(judul || aksi) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {judul && <h3 className="m-0 text-base font-bold text-gray-800">{judul}</h3>}
            {deskripsi && <p className="m-0 mt-1 text-sm text-gray-500">{deskripsi}</p>}
          </div>
          {aksi}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kosong({ teks }) {
  return <p className="m-0 rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">{teks}</p>;
}

export function Penanda({ warna, teks, garis }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-gray-600">
      {garis ? (
        <span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: warna }} />
      ) : (
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: warna }} />
      )}
      {teks}
    </span>
  );
}

export function StatusUjian({ status }) {
  const draft = status === "draft";
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-xs font-semibold", draft ? "bg-gray-100 text-gray-600" : "bg-blue-100 text-blue-700")}>
      {draft ? "Draft" : "Dibuka"}
    </span>
  );
}

// Tooltip grafik: teks memakai warna teks; warna seri hanya di penanda kecil
export function TooltipIsi({ active, payload, label, satuan = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="m-0 mb-1 font-semibold" style={{ color: C.teks }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="m-0 flex items-center gap-2" style={{ color: C.teks2 }}>
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color || p.payload?.fill }} />
          {p.name}: <b style={{ color: C.teks }}>{p.value}{satuan}</b>
        </p>
      ))}
    </div>
  );
}

/** Bar progres siswa: selesai / mengerjakan / belum mulai */
export function Progres({ u, lebar = "w-44" }) {
  const total = u.peserta || 0;
  const pct = (n) => (total ? (n / total) * 100 : 0);
  return (
    <div>
      <div className={clsx("flex h-2.5 gap-0.5 overflow-hidden rounded-full", lebar)} style={{ background: C.belum }}>
        <div style={{ width: `${pct(u.siswa_selesai)}%`, background: C.selesai }} />
        <div style={{ width: `${pct(u.mengerjakan)}%`, background: C.mengerjakan }} />
      </div>
      <p className="m-0 mt-1 text-xs text-gray-500">
        {total ? `${u.siswa_selesai}/${total} selesai · ${u.mengerjakan} mengerjakan` : "Belum ada peserta"}
      </p>
    </div>
  );
}

export const Th = ({ children, kanan }) => (
  <th className={clsx("whitespace-nowrap px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-gray-500", kanan ? "text-right" : "text-left")}>
    {children}
  </th>
);
export const Td = ({ children, kanan, className }) => (
  <td className={clsx("px-3 py-3 align-middle", kanan && "text-right", className)}>{children}</td>
);
export function Tabel({ kepala, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>{kepala}</tr>
        </thead>
        <tbody className="divide-y divide-gray-100">{children}</tbody>
      </table>
    </div>
  );
}
