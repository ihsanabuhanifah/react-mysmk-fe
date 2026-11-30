import React from "react";
import clsx from "clsx";
import {
  MdAccessTime,
  MdArrowForward,
  MdCheckCircle,
  MdEditNote,
  MdPerson,
  MdPlayArrow,
  MdReplay,
  MdTimer,
  MdLayers,
} from "react-icons/md";
import { ikonMapel } from "../../../utils/ikonMapel";

// waktu_mulai/waktu_selesai ujian = jam dinding WIB berlabel UTC -> waktu nyata = label - 7 jam
const WIB_MS = 7 * 60 * 60 * 1000;
const waktuNyata = (s) => new Date(new Date(s).getTime() - WIB_MS);
const formatWaktu = (s) =>
  s && s !== "-"
    ? waktuNyata(s).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "-";

function sisa(ms) {
  const menit = Math.max(Math.floor(ms / 60000), 0);
  if (menit < 60) return `${menit} menit`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam`;
  return `${Math.floor(jam / 24)} hari`;
}

// 90 -> "90 menit", 120 -> "2 jam", 4320 -> "3 hari"
function formatDurasi(menit) {
  const m = Number(menit);
  if (m >= 1440 && m % 1440 === 0) return `${m / 1440} hari`;
  if (m >= 120 && m % 60 === 0) return `${m / 60} jam`;
  return `${m} menit`;
}

// Nama jenis ujian; header kartu memakai warna tema aplikasi (teal)
const NAMA_JENIS = { pas: "PAS", pts: "PTS", us: "Ujian Sekolah", harian: "Harian", tugas: "Tugas", projek: "Projek" };
const temaJenis = (j) => ({ nama: NAMA_JENIS[j] || String(j || "Ujian").toUpperCase(), header: "from-[#128043] to-[#18a558]" });

// Status untuk ditampilkan (keputusan boleh/tidaknya mulai tetap di server)
function statusKartu(item) {
  if (item.status === "progress") return { teks: "Sedang dikerjakan", kelas: "bg-blue-50 text-blue-700", ikon: MdPlayArrow };
  if (Number(item.remidial_count) === 1) return { teks: "Remedial", kelas: "bg-orange-50 text-orange-700", ikon: MdReplay };
  const sekarang = Date.now();
  const mulai = waktuNyata(item.ujian.waktu_mulai).getTime();
  const selesai = waktuNyata(item.ujian.waktu_selesai).getTime();
  if (sekarang < mulai) return { teks: `Dibuka ${sisa(mulai - sekarang)} lagi`, kelas: "bg-gray-100 text-gray-700", ikon: MdAccessTime };
  if (sekarang > selesai) return { teks: "Waktu ujian habis", kelas: "bg-red-50 text-red-600", ikon: MdAccessTime };
  return {
    teks: `Berlangsung · tutup ${sisa(selesai - sekarang)} lagi`,
    kelas: selesai - sekarang < 24 * 3600e3 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700",
    ikon: MdTimer,
    aktif: true,
  };
}

function tombolKartu(status) {
  if (status === "progress") return { teks: "Lanjutkan Ujian", ikon: MdPlayArrow, kelas: "bg-blue-600 hover:bg-blue-700" };
  if (status === "finish") return { teks: "Selesai Dikerjakan", ikon: MdCheckCircle, kelas: "bg-gray-300 cursor-not-allowed" };
  return { teks: "Kerjakan Sekarang", ikon: MdEditNote, kelas: "bg-[#18a558] hover:bg-[#128043]" };
}

export default function Card({ item, handleExam }) {
  const tema = temaJenis(item.ujian.jenis_ujian);
  const st = statusKartu(item);
  const tombol = tombolKartu(item.status);
  const IkonStatus = st.ikon;
  const IkonTombol = tombol.ikon;
  const IkonMapel = ikonMapel(item.mapel.nama_mapel);
  const tipe = item.ujian.tipe_ujian === "open" ? "Open Book" : item.ujian.tipe_ujian === "closed" ? "Closed Book" : null;

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Header berwarna per jenis ujian */}
      <div className={clsx("relative bg-gradient-to-r px-4 pb-4 pt-3 text-white", tema.header)}>
        {/* Ilustrasi mapel (ikon besar samar) */}
        <div className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white opacity-10" />
        <IkonMapel
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 right-3 text-white opacity-20 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          size={92}
        />
        <div className="relative flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white bg-opacity-25 px-2.5 py-0.5 text-xs font-semibold">{tema.nama}</span>
            {tipe && <span className="rounded-full bg-white bg-opacity-25 px-2.5 py-0.5 text-xs font-semibold">{tipe}</span>}
            {item.ujian.is_hirarki ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#128043]">
                <MdLayers /> Tahap {item.ujian.urutan}
              </span>
            ) : null}
          </div>
          {item.ujian.durasi ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-white">
              <MdTimer /> {formatDurasi(item.ujian.durasi)}
            </span>
          ) : null}
        </div>
        <div className="relative mt-4 flex items-center gap-3 pr-16">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-black text-[#128043] shadow-sm">
            <IkonMapel size={22} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 truncate text-lg font-bold leading-tight text-white" title={item.mapel.nama_mapel}>
              {item.mapel.nama_mapel}
            </h3>
            <p className="m-0 truncate text-sm text-white opacity-90" title={item.ujian.judul_ujian}>
              {item.ujian.judul_ujian || "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Isi */}
      <div className="flex flex-1 flex-col p-4">
        <span className={clsx("mb-3 inline-flex self-start items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", st.kelas)}>
          {st.aktif && (
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
          )}
          {!st.aktif && <IkonStatus />}
          {st.teks}
        </span>

        <p className="mb-3 flex items-center gap-1.5 text-sm text-gray-700">
          <MdPerson className="shrink-0 text-gray-500" />
          <span className="truncate">{item.teacher?.nama_guru || "-"}</span>
        </p>

        {/* Jadwal: mulai -> selesai */}
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-[11px] font-semibold uppercase tracking-wide text-gray-500">Mulai</p>
            <p className="m-0 truncate text-sm font-semibold text-gray-800">{formatWaktu(item.ujian.waktu_mulai)}</p>
          </div>
          <MdArrowForward className="shrink-0 text-gray-300" />
          <div className="min-w-0 flex-1 text-right">
            <p className="m-0 text-[11px] font-semibold uppercase tracking-wide text-gray-500">Selesai</p>
            <p className="m-0 truncate text-sm font-semibold text-gray-800">{formatWaktu(item.ujian.waktu_selesai)}</p>
          </div>
        </div>

        <button
          type="button"
          disabled={item.status === "finish"}
          onClick={() => {
            localStorage.setItem("mapel", item.mapel.nama_mapel);
            handleExam();
          }}
          className={clsx(
            "mt-auto flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm transition",
            tombol.kelas,
          )}
        >
          <IkonTombol size={18} /> {tombol.teks}
        </button>
      </div>
    </div>
  );
}
