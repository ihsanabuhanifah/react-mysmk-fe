import React, { useState } from "react";
import clsx from "clsx";
import dayjs from "dayjs";
import { Dropdown, Menu, Sidebar } from "semantic-ui-react";
import {
  MdAdd,
  MdCheckCircle,
  MdEdit,
  MdEditNote,
  MdFilterList,
  MdInfoOutline,
  MdMosque,
  MdPictureAsPdf,
  MdEventBusy,
  MdImage,
  MdChevronRight,
} from "react-icons/md";
import LayoutSiswa from "../../../module/layoutSiswa";
import {
  useDownloadPdf,
  useDownloadPdfBulanan,
  useLaporanHariIni,
  useLaporanPklList,
} from "../../../api/siswa/laporan-pkl";
import { PaginationTable } from "../../../components";
import LoadingKonten from "../../../components/LoadingKonten";
import PanelFilterSiswa from "../../../components/PanelFilterSiswa";
import { DetailLaporanModal, FormLaporanModal, DiniyyahModal } from "./LaporanModals";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const OPSI_BULAN = [
  ...BULAN.map((b, i) => ({ key: b, value: String(i + 1), text: b })),
  { key: "semua", value: "Semua Bulan", text: "Semua bulan" },
];
const tahunIni = dayjs().year();
const OPSI_TAHUN = [tahunIni, tahunIni - 1, tahunIni - 2].map((t) => ({ key: t, value: t, text: String(t) }));

const tglPanjang = (s) =>
  s ? new Date(`${s}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-";

const sudahDiniyyah = (item) => (item?.laporan_diniyyah_harian || []).length > 0;

function StatusChip({ status }) {
  const izin = status === "izin";
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        izin ? "bg-yellow-100 text-yellow-800" : "bg-[#e8f6ee] text-[#128043]",
      )}
    >
      {izin ? <MdEventBusy /> : <MdCheckCircle />} {izin ? "Izin" : "Hadir"}
    </span>
  );
}

function DiniyyahChip({ item }) {
  return sudahDiniyyah(item) ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
      <MdMosque /> Diniyyah terisi
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
      <MdMosque /> Diniyyah belum
    </span>
  );
}

function TombolKecil({ onClick, children, utama, title, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        utama ? "bg-[#18a558] text-white hover:bg-[#128043]" : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
      )}
    >
      {children}
    </button>
  );
}

const LaporanPkl = () => {
  const [visible, setVisible] = useState(false);
  const {
    mutate: downloadPdf,
    isLoading: loadPdf,
    params: pdfParams,
    setParams: setPdfParams,
  } = useDownloadPdf();
  const { mutate: downloadSemua, isLoading: loadSemua } = useDownloadPdfBulanan();
  const { data, isFetching, isLoading, setParams, handleFilter, handleClear, handlePageSize, handlePage, params } =
    useLaporanPklList();
  const { data: hariIni, isLoading: loadHariIni } = useLaporanHariIni();

  const [detailId, setDetailId] = useState(null);
  const [formModal, setFormModal] = useState(null); // { mode: "create" } | { mode: "edit", id }
  const [diniyyah, setDiniyyah] = useState(null); // item laporan
  const today = dayjs().format("YYYY-MM-DD");
  const filterAktif = !!(params.dariTanggal || params.status_kehadiran);

  const unduh = () => (pdfParams?.bulan === "Semua Bulan" ? downloadSemua() : downloadPdf());

  return (
    <LayoutSiswa title="Jurnal PKL">
      <DetailLaporanModal id={detailId} onClose={() => setDetailId(null)} />
      {formModal && (
        <FormLaporanModal
          key={formModal.id || "baru"}
          mode={formModal.mode}
          id={formModal.id}
          onClose={() => setFormModal(null)}
        />
      )}
      {diniyyah && <DiniyyahModal key={diniyyah.id} laporan={diniyyah} onClose={() => setDiniyyah(null)} />}

      {/* Panel filter */}
      <Sidebar
        as={Menu}
        animation="overlay"
        direction="right"
        onHide={() => setVisible(false)}
        vertical
        visible={visible}
        width="wide"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleFilter();
            setVisible(false);
          }}
        >
          <PanelFilterSiswa
            keterangan="Saring jurnal berdasarkan tanggal & kehadiran"
            onTutup={() => setVisible(false)}
            onReset={() => {
              handleClear();
              setVisible(false);
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-gray-800">Dari tanggal</span>
              <input
                type="date"
                value={params.dariTanggal || ""}
                onChange={(e) =>
                  setParams((p) => ({
                    ...p,
                    dariTanggal: e.target.value || null,
                    sampaiTanggal: p.sampaiTanggal && p.sampaiTanggal < e.target.value ? null : p.sampaiTanggal,
                  }))
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#18a558]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-gray-800">Sampai tanggal</span>
              <input
                type="date"
                disabled={!params.dariTanggal}
                min={params.dariTanggal || undefined}
                value={params.sampaiTanggal || ""}
                onChange={(e) => setParams((p) => ({ ...p, sampaiTanggal: e.target.value || null }))}
                className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#18a558] disabled:bg-gray-50"
              />
            </label>
            <div>
              <span className="mb-1.5 block text-sm font-bold text-gray-800">Kehadiran</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  [null, "Semua"],
                  ["hadir", "Hadir"],
                  ["izin", "Izin"],
                ].map(([v, t]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setParams((p) => ({ ...p, status_kehadiran: v }))}
                    className={clsx(
                      "rounded-xl border py-2 text-sm font-semibold",
                      (params.status_kehadiran || null) === v
                        ? "border-[#18a558] bg-[#e8f6ee] text-[#128043]"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </PanelFilterSiswa>
        </form>
      </Sidebar>

      <div className="w-full space-y-5">
        {/* Jurnal hari ini */}
        {loadHariIni ? (
          <div className="h-36 animate-pulse rounded-2xl bg-gray-100" />
        ) : hariIni ? (
          <section className="overflow-hidden rounded-2xl border border-[#a3dbb9] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#128043] to-[#18a558] px-5 py-3 text-white">
              <p className="m-0 flex items-center gap-2 font-semibold">
                <MdCheckCircle size={20} /> Jurnal hari ini sudah diisi
              </p>
              <span className="text-sm text-green-50">{tglPanjang(today)}</span>
            </div>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              {hariIni.foto ? (
                <img src={hariIni.foto} alt="Foto kegiatan" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                  <MdImage size={28} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap gap-1.5">
                  <StatusChip status={hariIni.status} />
                  <DiniyyahChip item={hariIni} />
                </div>
                <p className="m-0 truncate text-lg font-bold text-gray-900">{hariIni.judul_kegiatan}</p>
                <p className="m-0 line-clamp-2 text-sm text-gray-700">{hariIni.isi_laporan}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <TombolKecil utama={!sudahDiniyyah(hariIni)} onClick={() => setDiniyyah(hariIni)}>
                  <MdMosque size={18} /> {sudahDiniyyah(hariIni) ? "Ubah Diniyyah" : "Isi Diniyyah"}
                </TombolKecil>
                <TombolKecil onClick={() => setFormModal({ mode: "edit", id: hariIni.id })}>
                  <MdEdit size={18} /> Edit
                </TombolKecil>
                <TombolKecil onClick={() => setDetailId(hariIni.id)}>
                  <MdInfoOutline size={18} /> Detail
                </TombolKecil>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#128043] to-[#18a558] p-6 text-white shadow-md">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white opacity-10" />
            <MdEditNote className="pointer-events-none absolute -bottom-4 right-6 text-white opacity-20" size={120} />
            <div className="relative">
              <p className="m-0 text-sm text-green-50">{tglPanjang(today)}</p>
              <h2 className="mb-1 mt-1 text-2xl font-black text-white">Kamu belum mengisi jurnal hari ini</h2>
              <p className="m-0 max-w-xl text-sm text-green-50">
                Ceritakan kegiatan PKL hari ini beserta foto dokumentasinya. Kalau berhalangan, pilih “Izin” di formulir.
              </p>
              <button
                type="button"
                onClick={() => setFormModal({ mode: "create" })}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-base font-bold text-[#128043] shadow hover:bg-green-50"
              >
                <MdAdd size={22} /> Isi Jurnal Hari Ini
              </button>
            </div>
          </section>
        )}

        {/* Toolbar riwayat */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
          <p className="m-0 flex-1 px-1 text-base font-bold text-gray-900">
            Riwayat jurnal
            {data?.pagination?.total !== undefined && (
              <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                {data.pagination.total} laporan
              </span>
            )}
            {filterAktif && (
              <span className="ml-2 rounded-full bg-[#e8f6ee] px-2 py-0.5 text-xs font-semibold text-[#128043]">
                filter aktif
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVisible(true)}
              className="flex items-center gap-1.5 rounded-xl border border-[#a3dbb9] bg-[#e8f6ee] px-4 py-2.5 text-sm font-semibold text-[#128043] hover:bg-[#d1eedd]"
            >
              <MdFilterList size={18} /> Filter
            </button>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1 pl-3">
              <MdPictureAsPdf className="text-red-500" size={18} />
              <Dropdown
                inline
                placeholder="Pilih bulan"
                options={OPSI_BULAN}
                value={pdfParams?.bulan || null}
                onChange={(e, d) => setPdfParams((p) => ({ ...p, bulan: d.value }))}
              />
              {pdfParams?.bulan !== "Semua Bulan" && (
                <Dropdown
                  inline
                  options={OPSI_TAHUN}
                  value={pdfParams?.tahun}
                  onChange={(e, d) => setPdfParams((p) => ({ ...p, tahun: d.value }))}
                />
              )}
              <button
                type="button"
                onClick={unduh}
                disabled={!pdfParams?.bulan || loadPdf || loadSemua}
                className="rounded-lg bg-[#18a558] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#128043] disabled:opacity-50"
              >
                {loadPdf || loadSemua ? "Menyiapkan..." : "Download PDF"}
              </button>
            </div>
          </div>
        </div>

        {/* Daftar jurnal */}
        {isLoading || isFetching ? (
          <LoadingKonten teks="Memuat jurnal..." />
        ) : !data?.data?.length ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-white py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f6ee] text-[#18a558]">
              <MdEditNote size={28} />
            </span>
            <p className="m-0 text-base font-semibold text-gray-800">
              {filterAktif ? "Tidak ada jurnal sesuai filter" : "Belum ada jurnal"}
            </p>
            <p className="m-0 text-sm text-gray-600">
              {filterAktif ? "Coba ubah atau reset filter." : "Jurnal yang kamu isi setiap hari akan muncul di sini."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.data.map((item) => {
              const d = new Date(`${item.tanggal}T00:00:00`);
              const bisaUbah = item.tanggal === today; // edit & diniyyah hanya di hari yang sama
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-[#a3dbb9] sm:flex-row sm:items-center"
                >
                  <div
                    className={clsx(
                      "flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl leading-none",
                      item.status === "izin" ? "bg-yellow-50 text-yellow-800" : "bg-[#e8f6ee] text-[#128043]",
                    )}
                  >
                    <span className="text-xs font-semibold">{d.toLocaleDateString("id-ID", { weekday: "short" })}</span>
                    <span className="text-2xl font-black">{d.getDate()}</span>
                    <span className="text-[11px] font-semibold uppercase">
                      {d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" })}
                    </span>
                  </div>
                  <button type="button" onClick={() => setDetailId(item.id)} className="min-w-0 flex-1 text-left">
                    <div className="mb-1 flex flex-wrap gap-1.5">
                      <StatusChip status={item.status} />
                      <DiniyyahChip item={item} />
                      {bisaUbah && (
                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">Hari ini</span>
                      )}
                    </div>
                    <p className="m-0 truncate text-base font-bold text-gray-900">{item.judul_kegiatan}</p>
                    <p className="m-0 line-clamp-2 text-sm text-gray-700">{item.isi_laporan}</p>
                  </button>
                  {item.foto && (
                    <img src={item.foto} alt="" className="hidden h-16 w-16 shrink-0 rounded-xl object-cover sm:block" />
                  )}
                  <div className="flex shrink-0 items-center gap-2">
                    {bisaUbah && (
                      <>
                        <TombolKecil onClick={() => setDiniyyah(item)} title="Isi laporan diniyyah">
                          <MdMosque size={18} /> Diniyyah
                        </TombolKecil>
                        <TombolKecil onClick={() => setFormModal({ mode: "edit", id: item.id })} title="Edit laporan">
                          <MdEdit size={18} />
                        </TombolKecil>
                      </>
                    )}
                    <TombolKecil onClick={() => setDetailId(item.id)} title="Detail">
                      Detail <MdChevronRight size={18} />
                    </TombolKecil>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <PaginationTable
          page={params.page}
          pageSize={params.pageSize}
          setPage={handlePage}
          setPageSize={handlePageSize}
          totalPages={data?.pagination?.total}
        />
      </div>
    </LayoutSiswa>
  );
};

export default LaporanPkl;
