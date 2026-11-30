// Jadwal Asesmen: semua ujian PAS / PTS / US (milik semua guru) dalam periode tertentu.
// Periode disimpan di localStorage agar tidak perlu diatur ulang setiap membuka menu.
import React, { useMemo, useState } from "react";
import { useQuery } from "react-query";
import clsx from "clsx";
import { MdEventNote, MdSave, MdSearch, MdRefresh } from "react-icons/md";
import LayoutPage from "../../../module/layoutPage";
import { listUjianPeriode } from "../../../api/guru/ujian";
import { Kartu, Kosong, StatusUjian, Progres, Tabel, Th, Td, Penanda, C } from "../kepsek/ui";

const KUNCI_PERIODE = "jadwal_asesmen_periode";
const JENIS = [
  { value: "pas", label: "PAS", kelas: "bg-blue-100 text-blue-700" },
  { value: "pts", label: "PTS", kelas: "bg-purple-100 text-purple-700" },
  { value: "us", label: "US", kelas: "bg-orange-100 text-orange-700" },
];
const infoJenis = (j) => JENIS.find((x) => x.value === j) || { label: String(j).toUpperCase(), kelas: "bg-gray-100 text-gray-600" };

const bacaPeriode = () => {
  try {
    const p = JSON.parse(localStorage.getItem(KUNCI_PERIODE) || "null");
    return p && p.mulai && p.selesai ? p : null;
  } catch (e) {
    return null;
  }
};
const simpanPeriode = (p) => {
  try {
    localStorage.setItem(KUNCI_PERIODE, JSON.stringify(p));
  } catch (e) {
    /* browser menolak penyimpanan: periode tetap berlaku selama halaman terbuka */
  }
};

// Tanggal lokal "YYYY-MM-DD"
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const PRESET = [
  {
    label: "Minggu ini",
    buat: () => {
      const d = new Date();
      const senin = new Date(d);
      senin.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const ahad = new Date(senin);
      ahad.setDate(senin.getDate() + 6);
      return { mulai: iso(senin), selesai: iso(ahad) };
    },
  },
  {
    label: "Bulan ini",
    buat: () => {
      const d = new Date();
      return { mulai: iso(new Date(d.getFullYear(), d.getMonth(), 1)), selesai: iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
    },
  },
  {
    label: "30 hari ke depan",
    buat: () => {
      const d = new Date();
      const s = new Date(d);
      s.setDate(d.getDate() + 30);
      return { mulai: iso(d), selesai: iso(s) };
    },
  },
];

const formatHari = (tgl) =>
  new Date(`${tgl}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatTglPendek = (tgl) =>
  new Date(`${tgl}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
const jam = (s) => (s ? s.slice(11, 16).replace(":", ".") : "-");

export default function JadwalAsesmen() {
  const [periode, setPeriode] = useState(bacaPeriode);
  const [draf, setDraf] = useState(() => bacaPeriode() || PRESET[1].buat());
  const [jenis, setJenis] = useState([]); // kosong = semua
  const [kelas, setKelas] = useState("");
  const [cari, setCari] = useState("");

  const valid = draf.mulai && draf.selesai && draf.mulai <= draf.selesai;
  const berubah = !periode || periode.mulai !== draf.mulai || periode.selesai !== draf.selesai;

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery(
    ["guru/ujian/periode", periode?.mulai, periode?.selesai],
    () => listUjianPeriode({ mulai: periode.mulai, selesai: periode.selesai }),
    { enabled: !!periode, refetchOnWindowFocus: false, keepPreviousData: true, select: (r) => r.data }
  );

  const terapkan = () => {
    if (!valid) return;
    simpanPeriode(draf);
    setPeriode(draf);
  };

  const semua = useMemo(() => data?.data || [], [data]);
  const daftarKelas = useMemo(() => [...new Set(semua.map((u) => u.nama_kelas).filter(Boolean))].sort(), [semua]);
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return semua.filter(
      (u) =>
        (!jenis.length || jenis.includes(u.jenis)) &&
        (!kelas || u.nama_kelas === kelas) &&
        (!q || [u.mapel, u.guru, u.judul, u.nama_kelas].some((x) => String(x || "").toLowerCase().includes(q)))
    );
  }, [semua, jenis, kelas, cari]);

  const perHari = useMemo(() => {
    const peta = new Map();
    tampil.forEach((u) => {
      const t = (u.mulai || "").slice(0, 10) || "tanpa-jadwal";
      if (!peta.has(t)) peta.set(t, []);
      peta.get(t).push(u);
    });
    return Array.from(peta.entries());
  }, [tampil]);

  const hitung = (j) => semua.filter((u) => u.jenis === j).length;
  const toggleJenis = (j) => setJenis((cur) => (cur.includes(j) ? cur.filter((x) => x !== j) : [...cur, j]));

  return (
    <LayoutPage title="Jadwal Asesmen">
      <div className="mx-auto max-w-7xl space-y-5 pb-10">
        {/* Periode */}
        <Kartu
          judul="Periode"
          deskripsi="Menampilkan ujian PAS, PTS, dan US milik semua guru. Periode disimpan di perangkat ini."
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Dari tanggal
              <input
                type="date"
                value={draf.mulai}
                onChange={(e) => setDraf((d) => ({ ...d, mulai: e.target.value }))}
                className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Sampai tanggal
              <input
                type="date"
                value={draf.selesai}
                min={draf.mulai}
                onChange={(e) => setDraf((d) => ({ ...d, selesai: e.target.value }))}
                className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={terapkan}
              disabled={!valid || !berubah}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MdSave className="h-4 w-4" /> {periode ? "Simpan & tampilkan" : "Simpan periode"}
            </button>
            <div className="flex flex-wrap gap-2 lg:ml-2">
              {PRESET.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setDraf(p.buat())}
                  className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 hover:border-teal-500 hover:text-teal-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          {!valid && <p className="m-0 mt-2 text-sm text-red-600">Tanggal selesai harus sama atau setelah tanggal mulai.</p>}
          {periode && berubah && valid && (
            <p className="m-0 mt-2 text-xs text-orange-600">Periode belum disimpan. Klik “Simpan & tampilkan”.</p>
          )}
        </Kartu>

        {!periode ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
            <MdEventNote className="h-10 w-10 text-gray-400" />
            <p className="m-0 font-semibold text-gray-700">Atur periode dulu</p>
            <p className="m-0 text-sm text-gray-500">Pilih rentang tanggal di atas lalu klik “Simpan periode”.</p>
          </div>
        ) : (
          <>
            {isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error?.response?.data?.msg || "Gagal memuat daftar ujian."}
              </div>
            )}

            {/* Filter */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-gray-700">
                  {formatTglPendek(periode.mulai)} – {formatTglPendek(periode.selesai)}
                </span>
                <span className="text-sm text-gray-400">·</span>
                {JENIS.map((j) => {
                  const aktif = jenis.includes(j.value);
                  return (
                    <button
                      key={j.value}
                      type="button"
                      onClick={() => toggleJenis(j.value)}
                      className={clsx(
                        "rounded-full border px-3 py-1 text-sm font-semibold transition",
                        aktif ? "border-teal-600 bg-teal-600 text-white" : "border-gray-300 bg-white text-gray-600 hover:border-teal-500"
                      )}
                    >
                      {j.label} <span className="font-normal opacity-75">{hitung(j.value)}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700"
                >
                  <option value="">Semua kelas</option>
                  {daftarKelas.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <MdSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    value={cari}
                    onChange={(e) => setCari(e.target.value)}
                    placeholder="Cari mapel / guru"
                    className="h-9 w-48 rounded-lg border border-gray-300 pl-8 pr-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  title="Muat ulang"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 hover:text-teal-700 disabled:opacity-60"
                >
                  <MdRefresh className={clsx("h-4 w-4", { "animate-spin": isFetching })} />
                </button>
              </div>
            </div>

            {data?.terpotong && (
              <p className="m-0 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
                Hanya {data.maks} ujian pertama yang ditampilkan. Persempit periode untuk melihat semuanya.
              </p>
            )}

            {isLoading ? (
              <Kosong teks="Memuat jadwal…" />
            ) : perHari.length === 0 ? (
              <Kosong teks="Tidak ada ujian PAS / PTS / US pada periode dan filter ini." />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <p className="m-0 text-sm text-gray-600">
                    <b className="text-gray-800">{tampil.length}</b> ujian di <b className="text-gray-800">{perHari.length}</b> hari
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Penanda warna={C.selesai} teks="Siswa selesai" />
                    <Penanda warna={C.mengerjakan} teks="Sedang mengerjakan" />
                    <Penanda warna={C.belum} teks="Belum" />
                  </div>
                </div>
                {perHari.map(([tgl, list]) => (
                  <Kartu
                    key={tgl}
                    judul={tgl === "tanpa-jadwal" ? "Tanpa jadwal" : formatHari(tgl)}
                    aksi={<span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">{list.length} ujian</span>}
                  >
                    <Tabel
                      kepala={
                        <>
                          <Th>Jam</Th>
                          <Th>Mapel</Th>
                          <Th>Kelas</Th>
                          <Th>Guru</Th>
                          <Th>Jenis</Th>
                          <Th kanan>Soal</Th>
                          <Th>Progres siswa</Th>
                        </>
                      }
                    >
                      {list.map((u) => {
                        const j = infoJenis(u.jenis);
                        return (
                          <tr key={u.id} className={u.waktu === "berjalan" ? "bg-orange-50" : undefined}>
                            <Td className="whitespace-nowrap">
                              <p className="m-0 font-semibold text-gray-800">
                                {jam(u.mulai)}–{jam(u.selesai)}
                              </p>
                              <p className="m-0 text-xs text-gray-500">{u.durasi} menit</p>
                            </Td>
                            <Td>
                              <p className="m-0 font-semibold text-gray-800">{u.mapel}</p>
                              <p className="m-0 max-w-xs truncate text-xs text-gray-500" title={u.judul}>
                                {u.judul}
                              </p>
                            </Td>
                            <Td className="text-gray-700">{u.nama_kelas}</Td>
                            <Td className="text-gray-600">{u.guru}</Td>
                            <Td>
                              <div className="flex flex-wrap gap-1">
                                <span className={clsx("rounded-full px-2 py-0.5 text-xs font-semibold", j.kelas)}>{j.label}</span>
                                <StatusUjian status={u.status} />
                                {u.waktu === "berjalan" && (
                                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">Berjalan</span>
                                )}
                              </div>
                            </Td>
                            <Td kanan className={u.jumlah_soal === 0 ? "font-semibold text-red-600" : "text-gray-700"}>
                              {u.jumlah_soal}
                            </Td>
                            <Td>
                              <Progres u={u} lebar="w-36" />
                            </Td>
                          </tr>
                        );
                      })}
                    </Tabel>
                  </Kartu>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </LayoutPage>
  );
}
