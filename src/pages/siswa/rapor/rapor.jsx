import React from "react";
import clsx from "clsx";
import { Menu, Sidebar, Table } from "semantic-ui-react";
import { MdSearch, MdFilterList, MdChevronRight } from "react-icons/md";
import LayoutSiswa from "../../../module/layoutSiswa";
import { TableLoading } from "../../../components";
import { useGetHasilBelajar } from "../../../api/siswa/hasil_belajar";
import FilterHasilBelajar from "./filter";
import ModalDetailRapor from "./ModalDetailRapor";
import LoadingKonten from "../../../components/LoadingKonten";
import { ikonMapel } from "../../../utils/ikonMapel";

const KKM = 75;
const fmt = (n) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 });
const tanggal = (s) => {
  const d = s ? new Date(s) : null;
  return d && !isNaN(d) ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";
};

// Nilai rata-rata: kosong = "-", hijau >= KKM, merah < KKM
function Nilai({ n }) {
  if (n === null || n === undefined || n === "") return <span className="text-gray-400">-</span>;
  return <span className={clsx("font-semibold", Number(n) >= KKM ? "text-[#128043]" : "text-red-600")}>{fmt(n)}</span>;
}

export default function Rapor() {
  const { data, isFetching, setParams, dataTa, params, dataKelas } = useGetHasilBelajar();
  const [visible, setVisible] = React.useState(false);
  const [detail, setDetail] = React.useState(null); // baris rapor yang sedang dilihat di modal

  return (
    <LayoutSiswa title="Rapor">
      {detail && <ModalDetailRapor item={detail} onClose={() => setDetail(null)} />}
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
        <FilterHasilBelajar
          params={params}
          setParams={setParams}
          setVisible={setVisible}
          dataTa={dataTa}
          dataKelas={dataKelas}
        />
      </Sidebar>

      <div className="w-full">
        {/* Cari & filter */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus-within:border-[#18a558] focus-within:bg-white">
            <MdSearch className="shrink-0 text-gray-500" size={20} />
            <input
              type="search"
              className="w-full border-0 bg-transparent text-sm text-gray-800 outline-none placeholder-gray-500"
              defaultValue={params.nama_mapel}
              onChange={(e) => setParams((prev) => ({ ...prev, nama_mapel: e.target.value }))}
              placeholder="Cari mata pelajaran..."
            />
          </label>
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#18a558] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#128043]"
          >
            <MdFilterList size={18} /> Filter
          </button>
        </div>

        {isFetching ? (
          <LoadingKonten />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table unstackable celled structured className="!text-sm">
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell rowSpan={2}>No</Table.HeaderCell>
                    <Table.HeaderCell rowSpan={2}>Mapel</Table.HeaderCell>
                    <Table.HeaderCell rowSpan={2}>Kelas / TA</Table.HeaderCell>
                    <Table.HeaderCell textAlign="center" colSpan={5}>
                      Rata-rata Nilai
                    </Table.HeaderCell>
                    <Table.HeaderCell textAlign="center" rowSpan={2}>
                      Nilai Akhir
                    </Table.HeaderCell>
                    <Table.HeaderCell rowSpan={2}>Deskripsi</Table.HeaderCell>
                    <Table.HeaderCell rowSpan={2}>Tanggal</Table.HeaderCell>
                    <Table.HeaderCell rowSpan={2} />
                  </Table.Row>
                  <Table.Row>
                    {["Tugas", "Harian", "PTS", "PAS", "US"].map((h) => (
                      <Table.HeaderCell key={h} textAlign="center">
                        {h}
                      </Table.HeaderCell>
                    ))}
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  <TableLoading count={12} isLoading={isFetching} data={data?.data} messageEmpty="Belum ada data rapor">
                    {data?.data.map((value, i) => {
                      const Ikon = ikonMapel(value?.mapel?.nama_mapel);
                      const akhir = value?.nilai;
                      const adaAkhir = akhir !== null && akhir !== undefined && akhir !== "";
                      return (
                        <Table.Row key={value.id || i}>
                          <Table.Cell className="text-gray-600">{i + 1}</Table.Cell>
                          <Table.Cell>
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f6ee] text-[#18a558]">
                                <Ikon size={16} />
                              </span>
                              <span className="font-semibold text-gray-900">{value?.mapel?.nama_mapel}</span>
                            </div>
                          </Table.Cell>
                          <Table.Cell className="whitespace-nowrap">
                            <p className="m-0 font-semibold text-gray-800">{value?.kelas?.nama_kelas || "-"}</p>
                            <p className="m-0 text-xs text-gray-600">{value?.tahun_ajaran?.nama_tahun_ajaran}</p>
                          </Table.Cell>
                          {["rata_nilai_tugas", "rata_nilai_harian", "rata_nilai_pts", "rata_nilai_pas", "rata_nilai_us"].map((k) => (
                            <Table.Cell key={k} textAlign="center">
                              <Nilai n={value?.[k]} />
                            </Table.Cell>
                          ))}
                          <Table.Cell textAlign="center">
                            {adaAkhir ? (
                              <span
                                className={clsx(
                                  "inline-flex min-w-[48px] justify-center rounded-lg px-2 py-1 font-bold",
                                  Number(akhir) >= KKM ? "bg-[#e8f6ee] text-[#128043]" : "bg-red-50 text-red-600",
                                )}
                              >
                                {fmt(akhir)}
                              </span>
                            ) : (
                              <span className="text-gray-500">-</span>
                            )}
                          </Table.Cell>
                          <Table.Cell className="max-w-[260px] text-gray-700">{value?.deskripsi || "-"}</Table.Cell>
                          <Table.Cell className="whitespace-nowrap text-gray-700">{tanggal(value?.createdAt)}</Table.Cell>
                          <Table.Cell>
                            <button
                              type="button"
                              onClick={() => setDetail(value)}
                              className="flex items-center gap-0.5 whitespace-nowrap rounded-lg border border-[#a3dbb9] bg-[#e8f6ee] px-3 py-1.5 text-sm font-semibold text-[#128043] hover:bg-[#d1eedd]"
                            >
                              Detail <MdChevronRight size={18} />
                            </button>
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </TableLoading>
                </Table.Body>
              </Table>
            </div>
            <p className="mt-3 text-sm text-gray-700">
              <span className="font-semibold text-[#128043]">Hijau</span> = tuntas (≥ {KKM}),{" "}
              <span className="font-semibold text-red-600">merah</span> = di bawah KKM, “-” = belum ada nilai.
            </p>
          </>
        )}
      </div>
    </LayoutSiswa>
  );
}
