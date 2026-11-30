import React, { useCallback, useEffect } from "react";
import clsx from "clsx";
import { Menu, Sidebar, Table } from "semantic-ui-react";
import { MdSearch, MdFilterList, MdRefresh, MdLayers, MdArrowForward } from "react-icons/md";
import { debounce } from "lodash";
import dayjs from "dayjs";
import LayoutSiswa from "../../../module/layoutSiswa";
import { useListHasilUjian } from "../../../api/siswa/hasil_ujian";
import { PaginationTable, TableLoading } from "../../../components";
import LoadingKonten from "../../../components/LoadingKonten";
import FilterHasilUjian from "./filterhasilujian";
import useList from "../../../hook/useList";
import { ikonMapel } from "../../../utils/ikonMapel";

const KKM = 75;
const NAMA_JENIS = { pas: "PAS", pts: "PTS", us: "US", harian: "Harian", tugas: "Tugas", projek: "Projek" };

const riwayatSkor = (exam) => {
  try {
    const r = typeof exam === "string" ? JSON.parse(exam) : exam;
    return Array.isArray(r) ? r.map(Number).filter((n) => Number.isFinite(n)) : [];
  } catch (e) {
    return [];
  }
};
const fmt = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 });
// waktu ujian = jam dinding WIB berlabel UTC
const jadwal = (s) =>
  s
    ? dayjs(s)
        .subtract(7, "hour")
        .toDate()
        .toLocaleString("id-ID", { day: "numeric", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "-";

// Nilai berwarna: hijau >= KKM, merah < KKM
function Nilai({ n, tebal }) {
  return (
    <span className={clsx(tebal ? "font-bold" : "font-semibold", n >= KKM ? "text-[#128043]" : "text-red-600")}>{fmt(n)}</span>
  );
}

function Chip({ children, kelas }) {
  return <span className={clsx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", kelas)}>{children}</span>;
}

export default function HasilUjian() {
  const { data, isFetching, params, setParams, loadMapel, dataMapel, loadKelas, handlePageSize, handlePage, refetch } =
    useListHasilUjian();
  const [visible, setVisible] = React.useState(false);
  const { dataGuru } = useList();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((value) => {
      setParams((prev) => ({ ...prev, judul_ujian: value }));
    }, 500),
    [setParams],
  );

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  const namaGuru = (id) => dataGuru?.data?.find((g) => g.id === id)?.nama_guru || "-";

  return (
    <LayoutSiswa title="Hasil Ujian">
      <Sidebar
        as={Menu}
        animation="overlay"
        icon="labeled"
        inverted
        direction="right"
        onHide={() => setVisible(false)}
        vertical
        visible={visible}
        width="wide"
      >
        <FilterHasilUjian params={params} setParams={setParams} setVisible={setVisible} dataMapel={dataMapel} />
      </Sidebar>

      <div className="w-full">
        {/* Cari, filter & refresh */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-[#18a558] focus-within:bg-white">
            <MdSearch className="shrink-0 text-gray-500" size={20} />
            <input
              type="search"
              className="w-full border-0 bg-transparent text-sm text-gray-700 outline-none placeholder-gray-400"
              onChange={(e) => debouncedSearch(e.target.value)}
              placeholder="Cari judul ujian..."
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#a3dbb9] bg-[#e8f6ee] px-4 py-2.5 text-sm font-semibold text-[#128043] hover:bg-[#d1eedd] sm:flex-none"
            >
              <MdFilterList size={18} /> Filter
            </button>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#18a558] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#128043] disabled:opacity-70 sm:flex-none"
            >
              <MdRefresh size={18} className={isFetching ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        {isFetching || loadMapel || loadKelas ? (
          <LoadingKonten />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table unstackable className="!text-sm">
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>No</Table.HeaderCell>
                    <Table.HeaderCell>Mapel</Table.HeaderCell>
                    <Table.HeaderCell>Nilai Ujian</Table.HeaderCell>
                    <Table.HeaderCell>Nilai Akhir</Table.HeaderCell>
                    <Table.HeaderCell>Guru</Table.HeaderCell>
                    <Table.HeaderCell>Kelas / TA</Table.HeaderCell>
                    <Table.HeaderCell>Status</Table.HeaderCell>
                    <Table.HeaderCell>Jadwal Ujian</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  <TableLoading count={8} isLoading={isFetching} data={data?.data} messageEmpty="Belum ada hasil ujian">
                    {data?.data.map((value, i) => {
                      const Ikon = ikonMapel(value.mapel?.nama_mapel);
                      const skor = riwayatSkor(value.exam);
                      const akhir = Number(value.exam_result);
                      const akhirTerisi = akhir > 0 || (value.is_lulus !== null && value.is_lulus !== undefined);
                      const jenis = value.ujian?.jenis_ujian;
                      const selesai = value.status === "finish";
                      return (
                        <Table.Row key={value.id || i}>
                          <Table.Cell className="text-gray-600">{(params.page - 1) * params.pageSize + i + 1}</Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f6ee] text-[#18a558]">
                                <Ikon size={16} />
                              </span>
                              <div className="min-w-0">
                                <p className="m-0 font-semibold text-gray-900">{value.mapel?.nama_mapel}</p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                  <Chip kelas="bg-[#e8f6ee] text-[#128043]">{NAMA_JENIS[jenis] || String(jenis || "-").toUpperCase()}</Chip>
                                  {value.ujian?.is_hirarki ? (
                                    <Chip kelas="bg-gray-100 text-gray-600">
                                      <MdLayers /> Tahap {value.urutan || value.ujian?.urutan}
                                    </Chip>
                                  ) : null}
                                  {value.ujian?.judul_ujian && (
                                    <span className="max-w-[220px] truncate text-xs text-gray-600" title={value.ujian.judul_ujian}>
                                      {value.ujian.judul_ujian}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </Table.Cell>
                          <Table.Cell>
                            {skor.length === 0 ? (
                              <span className="text-gray-500">-</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                {skor.map((n, k) => (
                                  <React.Fragment key={k}>
                                    {k > 0 && <MdArrowForward className="text-gray-300" title="remedial" />}
                                    <Nilai n={n} tebal={k === skor.length - 1} />
                                  </React.Fragment>
                                ))}
                              </span>
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {akhirTerisi ? (
                              <span
                                className={clsx(
                                  "inline-flex min-w-[52px] justify-center rounded-lg px-2 py-1 text-sm font-bold",
                                  akhir >= KKM ? "bg-[#e8f6ee] text-[#128043]" : "bg-red-50 text-red-600",
                                )}
                              >
                                {fmt(akhir)}
                              </span>
                            ) : (
                              <span className="text-sm text-gray-500">Belum diisi</span>
                            )}
                          </Table.Cell>
                          <Table.Cell className="whitespace-nowrap">{namaGuru(value.teacher_id)}</Table.Cell>
                          <Table.Cell className="whitespace-nowrap">
                            <p className="m-0 font-semibold text-gray-700">{value.kelas?.nama_kelas?.split(" ")[0] || "-"}</p>
                            <p className="m-0 text-xs text-gray-600">{value.tahun_ajaran?.nama_tahun_ajaran}</p>
                          </Table.Cell>
                          <Table.Cell>
                            {selesai ? (
                              <Chip kelas="bg-[#e8f6ee] text-[#128043]">Selesai</Chip>
                            ) : value.status === "progress" ? (
                              <Chip kelas="bg-blue-50 text-blue-700">Dikerjakan</Chip>
                            ) : (
                              <Chip kelas="bg-gray-100 text-gray-600">Belum</Chip>
                            )}
                          </Table.Cell>
                          <Table.Cell className="whitespace-nowrap text-sm text-gray-700">
                            <p className="m-0">{jadwal(value.ujian?.waktu_mulai)}</p>
                            <p className="m-0 text-xs text-gray-600">
                              s/d {jadwal(value.ujian?.waktu_selesai)} · {value.ujian?.durasi} menit
                            </p>
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </TableLoading>
                </Table.Body>
              </Table>
            </div>
            <PaginationTable
              page={params.page}
              pageSize={params.pageSize}
              setPage={handlePage}
              setPageSize={handlePageSize}
              totalPages={data?.count}
            />
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
              <span>Nilai Akhir diisi oleh guru.</span>
              <span>
                <span className="font-semibold text-[#128043]">Hijau</span> = tuntas (≥ {KKM}),{" "}
                <span className="font-semibold text-red-600">merah</span> = di bawah KKM.
              </span>
              <span className="inline-flex items-center gap-1">
                78 <MdArrowForward className="text-gray-300" /> 90 = nilai awal lalu remedial.
              </span>
            </p>
          </>
        )}
      </div>
    </LayoutSiswa>
  );
}
