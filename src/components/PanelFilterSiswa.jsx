import React from "react";
import { MdClose, MdFilterList, MdRestartAlt, MdCheck } from "react-icons/md";

/**
 * Kerangka panel filter halaman siswa (dipakai di dalam <Form> Formik).
 * Header: judul + tutup; isi: field; bawah: Reset & Terapkan (submit).
 */
export default function PanelFilterSiswa({ judul = "Filter", keterangan, onTutup, onReset, children }) {
  return (
    <section className="panel-filter-siswa flex h-screen flex-col bg-white text-left text-gray-800 shadow-2xl">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f6ee] text-[#18a558]">
            <MdFilterList size={20} />
          </span>
          <div>
            <p className="m-0 text-base font-bold text-gray-900">{judul}</p>
            {keterangan && <p className="m-0 text-xs text-gray-600">{keterangan}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onTutup}
          title="Tutup"
          className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
        >
          <MdClose size={22} />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">{children}</div>

      <div className="flex gap-2 border-t border-gray-100 px-5 py-4">
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <MdRestartAlt size={18} /> Reset
        </button>
        <button
          type="submit"
          className="flex flex-[2] items-center justify-center gap-1.5 rounded-xl bg-[#18a558] py-2.5 text-sm font-semibold text-white hover:bg-[#128043]"
        >
          <MdCheck size={18} /> Terapkan
        </button>
      </div>
    </section>
  );
}
