import React from "react";
import { Table, Sidebar, Menu } from "semantic-ui-react";
import { Toolbar, ToolbarKiri, ToolbarKanan, CariToolbar, TombolToolbar } from "../../../components/ToolbarHalaman";
import { rekapAbsensi } from "../../../api/guru/absensi";
import { useQuery } from "react-query";

import { TableLoading } from "../../../components";
import LayoutPage from "../../../module/layoutPage";
import { formatDay } from "../../../utils";
import PaginationTable from "../../../components/PaginationTable";
import FilterRekap from "./filterHalaqoh";
import { encodeURlFormat } from "../../../utils";
import usePage from "../../../hook/usePage";

import { downloadRekapAbsensi } from "../../../api/guru/absensi";
import useDownload from "../../../hook/useDownload";
import { listRekapHalaqoh } from "../../../api/guru/halaqoh";
export default function RekapHalaqoh() {
  let [visible, setVisible] = React.useState(false);
  const [filter, setFilter] = React.useState({});
  let { page, pageSize, setPage, setPageSize } = usePage();
 
  const params = {
    page,
    pageSize,
    ...filter,
    nama_siswa: encodeURlFormat(filter?.nama_siswa?.label),
    nama_kelas: encodeURlFormat(filter?.nama_kelas),
    nama_guru: encodeURlFormat(filter?.nama_guru),
    nama_mapel: encodeURlFormat(filter?.nama_mapel),
    tahun_ajaran: encodeURlFormat(filter?.tahun_ajaran),
    status_kehadiran: encodeURlFormat(filter?.status_kehadiran),
  };
  let { data, isLoading } = useQuery(
    //query key
    ["rekap_absensi_halaqoh", params],
    //axios function,triggered when page/pageSize change
    () => listRekapHalaqoh(params),
    //configuration
    {
      refetchInterval: 1000 * 60 * 60,
      select: (response) => {
        return response.data;
      },
    }
  );

  let { isLoadingDownload, handleDownload } = useDownload({
    filename: "rekap-absensi.xlsx",
    onDownload: () => {
      return downloadRekapAbsensi(params);
    },
  });

  const handleEvent = (event) => {

    console.log('ee' , event)
    if (event.key === "x") {
      console.log("ok", event);
    }
  };

  return (
    <LayoutPage
      title={"Rekap Absensi Kelas"}
      visible={visible}
      setVisible={setVisible}
    >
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
        <FilterRekap
          filter={filter}
          setFilter={setFilter}
          setVisible={setVisible}
        />
      </Sidebar>
      <section onKeyPress={handleEvent}  className="pb-10 ">
        <Toolbar>
          <ToolbarKiri>
            <CariToolbar placeholder="Search..." />
            <TombolToolbar
              varian="lembut"
              ikon="filter"
              onClick={() => {
                setVisible(!visible);
              }}
            >
              Filter
            </TombolToolbar>
          </ToolbarKiri>
          <ToolbarKanan>
            <TombolToolbar
              varian="sekunder"
              ikon="download"
              loading={isLoadingDownload}
              onClick={() => {
                handleDownload(params);
              }}
            >
              Download
            </TombolToolbar>
          </ToolbarKanan>
        </Toolbar>
        <Table celled selectable>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>No</Table.HeaderCell>

              <Table.HeaderCell>Tanggal</Table.HeaderCell>
              <Table.HeaderCell>Nama Siswa</Table.HeaderCell>
              
              <Table.HeaderCell>Nama Pengampu</Table.HeaderCell>
              <Table.HeaderCell>Status Kehadiran</Table.HeaderCell>
              <Table.HeaderCell>Dari Surat </Table.HeaderCell>
              <Table.HeaderCell>Dari Ayat</Table.HeaderCell>
              <Table.HeaderCell>Sampai Surat </Table.HeaderCell>
              <Table.HeaderCell>Sampai Ayat</Table.HeaderCell>
              <Table.HeaderCell>Total Halaman</Table.HeaderCell>
              <Table.HeaderCell>Keterangan</Table.HeaderCell>
              <Table.HeaderCell>Semester</Table.HeaderCell>
              <Table.HeaderCell>Tahun Pelajaran</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <TableLoading
              count={10}
              isLoading={isLoading}
              data={data?.absensi?.rows}
              messageEmpty={"Tidak Ditemukan Rekap pada filter yang dipilih"}
            >
              {data?.absensi?.rows?.map((value, index) => (
                <Table.Row key={index}>
                  <Table.Cell>{index + 1}</Table.Cell>
                  <Table.Cell>
                    <span className="capitalize">
                      {formatDay(value?.tanggal)}
                    </span>
                  </Table.Cell>
                  <Table.Cell>{value?.siswa?.nama_siswa}</Table.Cell>
                  
                  <Table.Cell>{value?.halaqoh?.teacher?.nama_guru}</Table.Cell>
                  <Table.Cell>
                    {value?.kehadiran?.nama_status_kehadiran}
                  </Table.Cell>
                  <Table.Cell>
                    {value?.keterangan === null ? "-" : value.keterangan}
                  </Table.Cell>
                  <Table.Cell>
                    {value?.keterangan === null ? "-" : value.keterangan}
                  </Table.Cell>
                  <Table.Cell>Semester {value?.semester}</Table.Cell>
                  <Table.Cell>
                    {value?.tahun_ajaran?.nama_tahun_ajaran}
                  </Table.Cell>
                </Table.Row>
              ))}
            </TableLoading>
          </Table.Body>
        </Table>
        <PaginationTable
          page={page}
          pageSize={pageSize}
          setPageSize={setPageSize}
          setPage={setPage}
          totalPages={data?.absensi?.count}
        />
      </section>
    </LayoutPage>
  );
}
