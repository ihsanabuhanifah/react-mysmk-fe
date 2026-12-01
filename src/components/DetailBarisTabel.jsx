import React, { useEffect, useState } from "react";
import {
  MdClose,
  MdEdit,
  MdDelete,
  MdContentCopy,
  MdBarChart,
  MdPublish,
  MdVisibility,
  MdDownload,
  MdHistory,
  MdPrint,
  MdGrading,
  MdTouchApp,
} from "react-icons/md";

/**
 * Detail baris tabel di HP (berlaku untuk SEMUA tabel: Semantic UI maupun HTML/Tailwind; dipasang sekali di App.js).
 * Di layar sempit tabel bisa digeser ke samping; agar tidak perlu menggeser, mengetuk sebuah baris
 * memunculkan lembar dari bawah berisi semua kolom baris itu (label: isi) beserta tombol aksinya.
 *
 * Aturan:
 * - hanya di HP (< 768px) dan hanya bila tabelnya memang terpotong (ada kolom di luar layar);
 * - ketukan pada tombol/link/checkbox/isian di dalam baris tetap berjalan normal (tidak dicegat);
 * - baris yang sudah punya onClick sendiri tidak dicegat; berlaku juga untuk tabel di dalam modal;
 * - tombol aksi di lembar memicu klik pada tombol aslinya, jadi perilakunya sama persis;
 * - tabel bisa dikecualikan dengan atribut data-tanpa-detail.
 */
const ELEMEN_INTERAKTIF = "button, a, input, select, textarea, label, .ui.checkbox, .ui.dropdown, [role=button], [contenteditable=true]";

// Props React tersimpan di elemen DOM (React 17: __reactProps$xxxx) -> cek apakah punya onClick sendiri
const punyaOnClick = (el) => {
  if (!el) return false;
  const kunci = Object.keys(el).find((k) => k.startsWith("__reactProps$"));
  return !!(kunci && el[kunci] && typeof el[kunci].onClick === "function");
};

// Tabel terpotong? Periksa tabel itu sendiri dan wadah scroll horizontal terdekat (tabel Tailwind
// biasanya dibungkus div overflow-x-auto sehingga yang terpotong adalah wadahnya).
function terpotong(table) {
  let el = table;
  for (let i = 0; el && i < 4; i++, el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 4) {
      const ox = getComputedStyle(el).overflowX;
      if (el === table || ox === "auto" || ox === "scroll") return true;
    }
  }
  return false;
}

// Label per kolom dari <thead>, memperhitungkan colspan/rowspan (mis. Rapor dengan judul dua tingkat)
function labelKolom(table) {
  let barisJudul = Array.from(table.querySelectorAll(":scope > thead > tr"));
  if (!barisJudul.length) {
    const pertama = table.querySelector(":scope > tbody > tr, :scope > tr");
    if (pertama && pertama.querySelector(":scope > th")) barisJudul = [pertama];
  }
  const grid = [];
  barisJudul.forEach((tr, r) => {
    grid[r] = grid[r] || [];
    let c = 0;
    Array.from(tr.children).forEach((th) => {
      while (grid[r][c] !== undefined) c++;
      const teks = (th.innerText || "").replace(/\s+/g, " ").trim();
      const cs = Number(th.colSpan) || 1, rs = Number(th.rowSpan) || 1;
      for (let i = 0; i < rs; i++) {
        grid[r + i] = grid[r + i] || [];
        for (let j = 0; j < cs; j++) grid[r + i][c + j] = { teks, induk: i === 0 && rs === 1 && cs > 1 };
      }
      c += cs;
    });
  });
  const jumlah = Math.max(0, ...grid.map((g) => g.length));
  const hasil = [];
  for (let c = 0; c < jumlah; c++) {
    const bagian = [];
    grid.forEach((g) => {
      const sel = g[c];
      if (sel && sel.teks && !bagian.includes(sel.teks)) bagian.push(sel.teks);
    });
    hasil.push(bagian.join(" · "));
  }
  return hasil;
}

const namaTombol = (el) => {
  const teks = (el.innerText || "").replace(/\s+/g, " ").trim();
  if (teks) return teks;
  if (el.title) return el.title;
  if (el.getAttribute("aria-label")) return el.getAttribute("aria-label");
  const ikon = el.querySelector("i.icon, svg");
  const kelas = ikon?.getAttribute("class") || "";
  if (/edit|pencil/.test(kelas)) return "Edit";
  if (/trash|delete|hapus/.test(kelas)) return "Hapus";
  if (/eye|info|detail/.test(kelas)) return "Detail";
  if (/history|clock/.test(kelas)) return "Riwayat";
  if (/download/.test(kelas)) return "Unduh";
  if (/laptop/.test(kelas)) return "Penilaian";
  if (/chart|bar|analis/.test(kelas)) return "Analisis";
  if (/copy|clone/.test(kelas)) return "Salin";
  if (/print/.test(kelas)) return "Cetak";
  return "";
};

// "ANALISIS" -> "Analisis"
const judulKapital = (t) => String(t || "").toLowerCase().replace(/(^|\s)\S/g, (h) => h.toUpperCase());

// Ikon & warna tombol aksi berdasarkan namanya (urutan = prioritas)
const GAYA_AKSI = [
  [/hapus|delete|batal/i, MdDelete, "border border-red-200 bg-red-50 text-red-700"],
  [/edit|ubah|update/i, MdEdit, "border border-blue-200 bg-blue-50 text-blue-700"],
  [/salin|copy|duplikat/i, MdContentCopy, "border border-purple-200 bg-purple-50 text-purple-700"],
  [/analisis|statistik|grafik/i, MdBarChart, "border border-orange-200 bg-orange-50 text-orange-700"],
  [/publish|terbit|kirim/i, MdPublish, "border border-[#18a558] bg-[#18a558] text-white"],
  [/penilaian|nilai/i, MdGrading, "border border-[#a3dbb9] bg-[#e8f6ee] text-[#128043]"],
  [/detail|lihat|buka/i, MdVisibility, "border border-[#a3dbb9] bg-[#e8f6ee] text-[#128043]"],
  [/unduh|download/i, MdDownload, "border border-gray-200 bg-gray-50 text-gray-700"],
  [/riwayat|history/i, MdHistory, "border border-gray-200 bg-gray-50 text-gray-700"],
  [/cetak|print/i, MdPrint, "border border-gray-200 bg-gray-50 text-gray-700"],
];
const gayaAksi = (nama) => {
  const g = GAYA_AKSI.find(([pola]) => pola.test(nama));
  return g ? { Ikon: g[1], kelas: g[2] } : { Ikon: MdTouchApp, kelas: "border border-[#18a558] bg-[#18a558] text-white" };
};

export default function DetailBarisTabel() {
  const [detail, setDetail] = useState(null); // { judul, isi: [{label, nilai}], aksi: [{nama, el}] }

  useEffect(() => {
    const onClick = (e) => {
      if (window.innerWidth >= 768) return;
      const td = e.target.closest?.("table > tbody > tr > td, table > tr > td");
      if (!td) return;
      const tr = td.parentElement;
      const table = tr.closest("table");
      if (!table || table.hasAttribute("data-tanpa-detail")) return;
      if (table.closest(".ql-editor, [data-detail-baris]")) return; // tabel di editor teks / di lembar ini sendiri
      if (e.target.closest(ELEMEN_INTERAKTIF)) return; // biarkan tombol/link/checkbox bekerja normal
      if (punyaOnClick(tr) || punyaOnClick(td)) return; // baris punya aksi sendiri
      if (!terpotong(table)) return; // tabel muat di layar -> tidak perlu
      if (tr.querySelector("td[colspan]") && tr.children.length === 1) return; // baris "data kosong"

      const labels = labelKolom(table);
      const isi = [];
      const aksi = [];
      Array.from(tr.children).forEach((sel, i) => {
        const label = labels[i] || `Kolom ${i + 1}`;
        const tombol = Array.from(sel.querySelectorAll("button, a[href], [role=button]")).filter(
          (b) => !b.disabled && !b.closest(".ui.checkbox"),
        );
        const hanyaCentang = sel.querySelector("input[type=checkbox], .ui.checkbox") && !(sel.innerText || "").trim();
        if (hanyaCentang) return;
        // nama tombol: teks/ikon tombol; jika tidak dikenali pakai judul kolomnya (mis. "Analisis", "Publish")
        tombol.forEach((b) => {
          const dariKolom = label && !/^aksi$/i.test(label.trim()) ? judulKapital(label) : "";
          aksi.push({ nama: namaTombol(b) || (tombol.length === 1 && dariKolom) || dariKolom || "Aksi", el: b });
        });
        const isian = Array.from(sel.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea, select"))
          .map((x) => String(x.value || "").trim())
          .filter(Boolean);
        const nilai = [(sel.innerText || "").replace(/\n{2,}/g, "\n").trim(), ...isian].filter(Boolean).join("\n");
        if (nilai && !(tombol.length && tombol.every((b) => (b.innerText || "").trim() && nilai.includes((b.innerText || "").trim())) && nilai.length < 40)) {
          isi.push({ label, nilai });
        } else if (!tombol.length) {
          isi.push({ label, nilai: "-" });
        }
      });
      const judul = isi.find((x) => x.nilai && x.nilai !== "-" && !/^\d+$/.test(x.nilai))?.nilai || "Detail";
      setDetail({ judul: judul.split("\n")[0], isi, aksi });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!detail) return undefined;
    const tutupEsc = (e) => e.key === "Escape" && setDetail(null);
    document.addEventListener("keydown", tutupEsc);
    return () => document.removeEventListener("keydown", tutupEsc);
  }, [detail]);

  if (!detail) return null;

  return (
    <div data-detail-baris className="fixed inset-0 z-[2000] flex items-end md:hidden" role="dialog" aria-modal="true" aria-label={detail.judul}>
      <div className="absolute inset-0 bg-black bg-opacity-40" onClick={() => setDetail(null)} />
      <div className="relative flex max-h-[85vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl">
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-gray-300" />
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-4 pb-3 pt-2">
          <p className="m-0 line-clamp-2 text-base font-bold text-gray-900">{detail.judul}</p>
          <button
            type="button"
            onClick={() => setDetail(null)}
            className="shrink-0 rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
            title="Tutup"
          >
            <MdClose size={22} />
          </button>
        </div>
        <dl className="m-0 flex-1 divide-y divide-gray-100 overflow-y-auto px-4">
          {detail.isi.map((x, i) => (
            <div key={i} className="flex gap-3 py-2.5">
              <dt className="w-2/5 shrink-0 text-xs font-semibold uppercase tracking-wide text-gray-500">{x.label}</dt>
              <dd className="m-0 min-w-0 flex-1 whitespace-pre-line break-words text-sm text-gray-900">{x.nilai}</dd>
            </div>
          ))}
        </dl>
        {detail.aksi.length > 0 && (
          <div className="grid grid-cols-2 gap-2 border-t border-gray-100 p-3">
            {detail.aksi.map((a, i) => {
              const { Ikon, kelas } = gayaAksi(a.nama);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setDetail(null);
                    // jalankan aksi tombol asli di baris tabel (handler React-nya tetap sama)
                    setTimeout(() => a.el.click(), 0);
                  }}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold ${kelas} ${
                    detail.aksi.length % 2 === 1 && i === detail.aksi.length - 1 ? "col-span-2" : ""
                  }`}
                >
                  <Ikon size={18} className="shrink-0" />
                  {a.nama}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
