import React from "react";
import clsx from "clsx";
import { Icon } from "semantic-ui-react";

/**
 * Toolbar seragam untuk bagian atas halaman (cari / filter / aksi).
 * Pemakaian:
 *   <Toolbar>
 *     <ToolbarKiri>
 *       <KolomToolbar label="Tanggal"><input type="date" className={kelasInputToolbar} /></KolomToolbar>
 *       <CariToolbar value={..} onChange={..} placeholder="Cari nama..." />
 *       <TombolToolbar varian="lembut" ikon="filter" onClick={..}>Filter</TombolToolbar>
 *     </ToolbarKiri>
 *     <ToolbarKanan>
 *       <TombolToolbar varian="sekunder" ikon="download">Download</TombolToolbar>
 *       <TombolToolbar ikon="add" onClick={..}>Tambah</TombolToolbar>
 *     </ToolbarKanan>
 *   </Toolbar>
 * Tombol selebar isinya (tidak fluid); di HP otomatis turun baris.
 */
export function Toolbar({ children, className }) {
  return (
    <section
      className={clsx(
        "mb-4 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function ToolbarKiri({ children, className }) {
  return <div className={clsx("toolbar-kiri flex min-w-0 flex-1 flex-wrap items-end gap-3", className)}>{children}</div>;
}

export function ToolbarKanan({ children, className }) {
  // HP: grid 2 kolom berlebar sama (tidak lagi turun baris dengan lebar acak); laptop: berjajar di kanan
  return (
    <div className={clsx("toolbar-kanan grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end lg:justify-end", className)}>
      {children}
    </div>
  );
}

/** Label kecil di atas sebuah isian toolbar (tanggal, dropdown, dll.) */
export function KolomToolbar({ label, children, className }) {
  return (
    <label className={clsx("block", className)}>
      {label && <span className="mb-1 block text-sm font-semibold text-gray-700">{label}</span>}
      {children}
    </label>
  );
}

/** Kelas untuk <input> biasa (date/text/number) agar setinggi tombol toolbar */
export const kelasInputToolbar =
  "h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none focus:border-[#18a558]";

/** Kotak pencarian toolbar (lebar fleksibel) */
export function CariToolbar({ value, onChange, placeholder = "Cari...", className, ...rest }) {
  return (
    <label
      className={clsx(
        "cari-toolbar flex h-10 w-full min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 focus-within:border-[#18a558] focus-within:bg-white sm:w-auto",
        className,
      )}
    >
      <Icon name="search" className="!m-0 !text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border-0 bg-transparent text-sm text-gray-800 outline-none placeholder-gray-400"
        {...rest}
      />
    </label>
  );
}

const VARIAN = {
  utama: "bg-[#18a558] text-white hover:bg-[#128043] border border-[#18a558]",
  lembut: "bg-[#e8f6ee] text-[#128043] hover:bg-[#d1eedd] border border-[#a3dbb9]",
  sekunder: "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200",
  info: "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200",
  peringatan: "bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200",
  bahaya: "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200",
};

/**
 * Tombol toolbar. varian: utama (hijau, aksi utama) | lembut (filter/tampilkan) | sekunder (outline)
 * | info | peringatan | bahaya. ikon = nama ikon semantic-ui (mis. "filter", "add", "download").
 */
export function TombolToolbar({
  varian = "utama",
  ikon,
  loading = false,
  disabled = false,
  type = "button",
  className,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-4",
        VARIAN[varian] || VARIAN.utama,
        className,
      )}
      {...rest}
    >
      {(ikon || loading) && <Icon name={loading ? "spinner" : ikon} loading={loading} className="!m-0" />}
      {children}
    </button>
  );
}

export default Toolbar;
// Catatan: sengaja tidak bernama Toolbar.jsx — sudah ada components/ToolBar.jsx (toolbar editor teks) dan disk Mac tidak membedakan huruf besar/kecil.
