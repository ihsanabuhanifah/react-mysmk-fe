import React from "react";
import clsx from "clsx";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import jwt_decode from "jwt-decode";
import {
  MdAccessTime,
  MdLock,
  MdRefresh,
  MdRateReview,
  MdReplay,
  MdChevronRight,
  MdInsights,
  MdTaskAlt,
  MdWarningAmber,
  MdEventNote,
  MdNotificationsActive,
  MdHistoryEdu,
  MdBarChart,
  MdCelebration,
} from "react-icons/md";
import LayoutSiswa from "../../../module/layoutSiswa";
import LoadingKonten from "../../../components/LoadingKonten";
import { useDashboardSiswa } from "../../../api/siswa/dashboard";
import { GrafikMapel } from "../../guru/kepsek/grafik";

// waktu_mulai/waktu_selesai ujian = jam dinding WIB berlabel UTC -> waktu nyata = label - 7 jam
const WIB_MS = 7 * 60 * 60 * 1000;
const waktuNyata = (s) => new Date(new Date(s).getTime() - WIB_MS);

const formatJadwal = (s) =>
  s
    ? waktuNyata(s).toLocaleString("id-ID", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "-";
const formatJam = (s) => waktuNyata(s).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
const formatTanggal = (s) =>
  s ? new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

const sisaMs = (s) => waktuNyata(s) - Date.now();
// "29 menit lagi" / "5 jam lagi" / "2 hari lagi"
function sisaWaktu(s) {
  const ms = sisaMs(s);
  if (ms <= 0) return "sudah ditutup";
  const menit = Math.floor(ms / 60000);
  if (menit < 60) return `${menit} menit lagi`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lagi`;
  return `${Math.floor(jam / 24)} hari lagi`;
}

const NAMA_JENIS = { pas: "PAS", pts: "PTS", us: "US", harian: "Harian", tugas: "Tugas", projek: "Projek" };
const namaJenis = (j) => NAMA_JENIS[j] || String(j || "").toUpperCase();
const angka = (n) => (n === null || n === undefined ? "-" : Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 }));

// Nama dari token login (profil siswa tidak selalu sudah dimuat di store)
function namaPengguna() {
  try {
    return jwt_decode(Cookies.get("mysmk_token") || "")?.name || "";
  } catch (e) {
    return "";
  }
}

function sapaan() {
  const jam = new Date().getHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 18) return "Selamat sore";
  return "Selamat malam";
}

/* ---------- komponen kecil ---------- */

function Kartu({ ikon: Ikon, judul, nilai, catatan, warna, children }) {
  const tema = {
    hijau: "bg-green-100 text-green-700",
    biru: "bg-blue-100 text-blue-700",
    merah: "bg-red-100 text-red-600",
    oranye: "bg-orange-100 text-orange-600",
    abu: "bg-gray-100 text-gray-500",
  }[warna];
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="mb-1 text-sm text-gray-500">{judul}</p>
          <p className="mb-0 text-3xl font-black leading-none text-gray-800">{nilai}</p>
        </div>
        <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", tema)}>
          <Ikon size={22} />
        </span>
      </div>
      {catatan && <p className="mb-0 mt-2 text-xs text-gray-500">{catatan}</p>}
      {children}
    </div>
  );
}

function Panel({ ikon: Ikon, judul, jumlah, aksi, children, className }) {
  return (
    <section className={clsx("flex flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-sm", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="m-0 flex items-center gap-2 text-base font-bold text-gray-800">
          {Ikon && <Ikon className="text-[#18a558]" size={20} />}
          {judul}
          {jumlah > 0 && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">{jumlah}</span>
          )}
        </h3>
        {aksi}
      </div>
      {children}
    </section>
  );
}

function Kosong({ ikon: Ikon = MdCelebration, teks }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 px-4 py-8 text-center">
      <Ikon size={32} className="text-gray-300" />
      <p className="m-0 text-sm text-gray-500">{teks}</p>
    </div>
  );
}

function TautanAksi({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-0.5 text-sm font-semibold text-[#128043] hover:text-[#0e6b37] hover:underline"
    >
      {children} <MdChevronRight size={18} />
    </button>
  );
}

// Blok tanggal di kiri baris ujian: tanggal tenggat (merah bila < 24 jam)
function BlokTanggal({ waktu, mendesak }) {
  const d = waktuNyata(waktu);
  return (
    <div
      className={clsx(
        "flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg leading-none",
        mendesak ? "bg-red-50 text-red-600" : "bg-[#e8f6ee] text-[#128043]",
      )}
    >
      <span className="text-lg font-black">{d.getDate()}</span>
      <span className="text-[10px] font-semibold uppercase">{d.toLocaleDateString("id-ID", { month: "short" })}</span>
    </div>
  );
}

function BarisUjian({ u, kiri, kanan, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-lg border border-gray-100 bg-white p-2.5 text-left transition hover:border-[#a3dbb9] hover:bg-[#e8f6ee]"
    >
      {kiri}
      <div className="min-w-0 flex-1">
        <p className="mb-0 truncate font-semibold text-gray-800">{u.nama_mapel}</p>
        <p className="mb-0 truncate text-xs text-gray-500">
          {[namaJenis(u.jenis_ujian), u.judul_ujian, u.nama_guru, u.urutan ? `tahap ${u.urutan}` : null]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      {kanan}
      <MdChevronRight className="shrink-0 text-gray-300 group-hover:text-[#128043]" size={20} />
    </button>
  );
}

// Lingkaran nilai: hijau = tuntas, merah = belum tuntas
function LingkaranNilai({ nilai, lulus }) {
  return (
    <div
      className={clsx(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 text-sm font-black",
        lulus ? "border-green-500 text-green-700" : "border-red-400 text-red-600",
      )}
    >
      {Math.round(nilai)}
    </div>
  );
}

/* ---------- halaman ---------- */

export default function DashboardSiswa() {
  const navigate = useNavigate();
  const { data, isLoading, isFetching, refetch, isError } = useDashboardSiswa();
  const keUjian = () => navigate("/siswa/ujian");

  if (isLoading) {
    return (
      <LayoutSiswa title="Dashboard">
        <LoadingKonten teks="Memuat dashboard..." />
      </LayoutSiswa>
    );
  }

  if (isError || !data) {
    return (
      <LayoutSiswa title="Dashboard">
        <div className="m-5 rounded-xl border bg-white p-8 text-center text-gray-600">
          Dashboard gagal dimuat.{" "}
          <button type="button" className="font-semibold text-[#128043] underline" onClick={() => refetch()}>
            Coba lagi
          </button>
        </div>
      </LayoutSiswa>
    );
  }

  const { ringkasan, harus_dikerjakan, segera_dibuka, perhatian, nilai_terbaru, nilai_per_mapel, kkm, tahun_ajaran } = data;
  const jumlahPerhatian = perhatian.remedial.length + perhatian.essay_menunggu.length + perhatian.terkunci.length;
  const namaDepan = String(namaPengguna()).trim().split(" ")[0];
  const pesan =
    harus_dikerjakan.length > 0
      ? `Ada ${harus_dikerjakan.length} ujian yang harus dikerjakan. Jangan sampai terlewat!`
      : perhatian.remedial.length > 0
        ? `Ada ${perhatian.remedial.length} remedial dari guru yang menunggu dikerjakan.`
        : "Tidak ada ujian yang harus dikerjakan saat ini. Tetap semangat belajar!";
  const rata = ringkasan.rata_rata;

  return (
    <LayoutSiswa title="Dashboard">
      <div className="space-y-5 px-5 pb-10 pt-4">
        {/* Sapaan */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#128043] to-[#18a558] p-6 text-white shadow-md">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white opacity-10" />
          <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white opacity-10" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="mb-1 text-sm text-green-50">{sapaan()},</p>
              <h2 className="m-0 text-2xl font-black capitalize text-white">
                {namaDepan ? namaDepan.toLowerCase() : "selamat datang"} 👋
              </h2>
              <p className="mb-0 mt-2 max-w-xl text-sm text-green-50">{pesan}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs font-semibold">
                TA {tahun_ajaran || "-"} · KKM {kkm}
              </span>
              <button
                type="button"
                onClick={() => refetch()}
                className="flex items-center gap-1 rounded-full bg-white bg-opacity-20 px-3 py-1 text-xs font-semibold text-white hover:bg-opacity-30"
              >
                <MdRefresh className={clsx(isFetching && "animate-spin")} size={16} /> Muat ulang
              </button>
            </div>
          </div>
        </div>

        {/* Kartu ringkasan */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Kartu ikon={MdInsights} judul="Rata-rata nilai" nilai={angka(rata)} warna={rata !== null && rata < kkm ? "merah" : "hijau"}>
            {rata !== null && (
              <div className="relative mt-3 h-1.5 rounded-full bg-gray-100" title={`Garis = KKM ${kkm}`}>
                <div
                  className={clsx("h-1.5 rounded-full", rata < kkm ? "bg-red-400" : "bg-green-500")}
                  style={{ width: `${Math.min(rata, 100)}%` }}
                />
                <div className="absolute -top-1 h-3.5 w-0.5 bg-gray-500" style={{ left: `${kkm}%` }} />
              </div>
            )}
          </Kartu>
          <Kartu ikon={MdTaskAlt} judul="Ujian selesai" nilai={ringkasan.ujian_selesai} catatan="tahun ajaran ini" warna="biru" />
          <Kartu
            ikon={MdWarningAmber}
            judul="Di bawah KKM"
            nilai={ringkasan.dibawah_kkm}
            catatan={ringkasan.dibawah_kkm ? `nilai kurang dari ${kkm}` : "semua tuntas 🎉"}
            warna={ringkasan.dibawah_kkm ? "merah" : "abu"}
          />
          <Kartu
            ikon={MdReplay}
            judul="Remedial"
            nilai={ringkasan.remedial}
            catatan={ringkasan.remedial ? "harus dikerjakan" : "tidak ada remedial"}
            warna={ringkasan.remedial ? "oranye" : "abu"}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Ujian yang harus dikerjakan */}
          <Panel
            ikon={MdEventNote}
            judul="Ujian yang harus dikerjakan"
            jumlah={harus_dikerjakan.length}
            aksi={<TautanAksi onClick={keUjian}>Menu Ujian</TautanAksi>}
          >
            {harus_dikerjakan.length === 0 ? (
              <Kosong teks="Tidak ada ujian yang harus dikerjakan saat ini." />
            ) : (
              <div className="space-y-2">
                {harus_dikerjakan.map((u) => {
                  const mendesak = !u.sedang_dikerjakan && sisaMs(u.waktu_selesai) < 24 * 3600e3;
                  return (
                    <BarisUjian
                      key={u.id}
                      u={u}
                      onClick={keUjian}
                      kiri={<BlokTanggal waktu={u.waktu_selesai} mendesak={mendesak} />}
                      kanan={
                        <div className="shrink-0 text-right">
                          {u.sedang_dikerjakan ? (
                            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700">
                              Sedang dikerjakan
                            </span>
                          ) : (
                            <span
                              className={clsx(
                                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
                                mendesak ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600",
                              )}
                            >
                              <MdAccessTime /> {sisaWaktu(u.waktu_selesai)}
                            </span>
                          )}
                          <p className="mb-0 mt-1 text-xs text-gray-500">
                            tutup {formatJam(u.waktu_selesai)} · {u.durasi} menit
                          </p>
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )}

            {segera_dibuka.length > 0 && (
              <>
                <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-gray-400">Segera dibuka</p>
                <div className="space-y-2">
                  {segera_dibuka.map((u) => (
                    <BarisUjian
                      key={u.id}
                      u={u}
                      onClick={keUjian}
                      kanan={<span className="shrink-0 text-xs text-gray-500">{formatJadwal(u.waktu_mulai)}</span>}
                    />
                  ))}
                </div>
              </>
            )}
          </Panel>

          {/* Perlu perhatian */}
          <Panel ikon={MdNotificationsActive} judul="Perlu perhatian" jumlah={jumlahPerhatian}>
            {jumlahPerhatian === 0 ? (
              <Kosong teks="Semua aman, tidak ada yang perlu diperhatikan." />
            ) : (
              <div className="space-y-4">
                {perhatian.remedial.length > 0 && (
                  <div className="rounded-lg border-l-4 border-orange-400 bg-orange-50 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-orange-700">
                      <MdReplay /> Remedial dari guru — kerjakan di menu Ujian
                    </p>
                    <div className="space-y-2">
                      {perhatian.remedial.map((u) => (
                        <BarisUjian key={u.id} u={u} onClick={keUjian} />
                      ))}
                    </div>
                  </div>
                )}
                {perhatian.terkunci.length > 0 && (
                  <div className="rounded-lg border-l-4 border-gray-400 bg-gray-50 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                      <MdLock /> Ujian bertingkat terkunci — selesaikan tahap sebelumnya
                    </p>
                    <div className="space-y-2">
                      {perhatian.terkunci.map((u) => (
                        <BarisUjian key={u.id} u={u} onClick={keUjian} />
                      ))}
                    </div>
                  </div>
                )}
                {perhatian.essay_menunggu.length > 0 && (
                  <div className="rounded-lg border-l-4 border-blue-400 bg-blue-50 p-3">
                    <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                      <MdRateReview /> Essay menunggu dinilai guru ({perhatian.essay_menunggu.length})
                    </p>
                    <p className="mb-2 text-xs text-gray-500">Nilainya muncul setelah guru memeriksa jawaban essay.</p>
                    <div className="flex flex-wrap gap-1.5">
                      {perhatian.essay_menunggu.map((u) => (
                        <span
                          key={u.id}
                          title={u.judul_ujian || u.nama_mapel}
                          className="max-w-full truncate rounded-full border border-blue-100 bg-white px-2.5 py-1 text-xs text-gray-700"
                        >
                          {u.nama_mapel}
                          {u.judul_ujian ? <span className="text-gray-400"> · {u.judul_ujian}</span> : null}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Nilai terbaru */}
          <Panel
            ikon={MdHistoryEdu}
            judul="Nilai terbaru"
            aksi={<TautanAksi onClick={() => navigate("/siswa/hasil-ujian")}>Semua hasil</TautanAksi>}
          >
            {nilai_terbaru.length === 0 ? (
              <Kosong ikon={MdHistoryEdu} teks="Belum ada nilai." />
            ) : (
              <div className="divide-y divide-gray-100">
                {nilai_terbaru.map((n) => (
                  <div key={n.id} className="flex items-center gap-3 py-3">
                    {n.menunggu_essay ? (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-blue-200 text-blue-500">
                        <MdRateReview size={18} />
                      </div>
                    ) : (
                      <LingkaranNilai nilai={n.nilai} lulus={n.lulus} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="mb-0 truncate font-semibold text-gray-800">{n.nama_mapel}</p>
                      <p className="mb-0 truncate text-xs text-gray-500">
                        {[namaJenis(n.jenis_ujian), n.judul_ujian, formatTanggal(n.selesai_pada)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {n.menunggu_essay ? (
                      <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        Menunggu dinilai
                      </span>
                    ) : (
                      <div className="shrink-0 text-right">
                        <span
                          className={clsx(
                            "rounded-full px-2.5 py-1 text-xs font-semibold",
                            n.lulus ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700",
                          )}
                        >
                          {n.lulus ? "Tuntas" : "Belum tuntas"}
                        </span>
                        <p className="mb-0 mt-1.5 text-xs text-gray-500">nilai {angka(n.nilai)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* Grafik nilai per mapel */}
          <Panel ikon={MdBarChart} judul="Rata-rata nilai per mapel">
            {nilai_per_mapel.length === 0 ? (
              <Kosong ikon={MdBarChart} teks="Belum ada nilai." />
            ) : (
              <GrafikMapel
                rows={nilai_per_mapel.map((m) => ({ mapel: m.nama_mapel, rata_rata: m.rata }))}
                kkm={kkm}
                lebarNama={170}
              />
            )}
          </Panel>
        </div>
      </div>
    </LayoutSiswa>
  );
}
