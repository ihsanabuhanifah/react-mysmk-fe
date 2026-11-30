import React, { useState } from "react";

import { Icon, Table, Checkbox, Input, Button } from "semantic-ui-react";

import { TableLoading, ViewButton } from "../../../components";

import { PaginationTable } from "../../../components";
import { LabelStatus, LabelTipeUjian } from "../../../components/Label";

const TableSoal = ({
  data,
  value,
  setFieldValue,
  isLoading,
  index,
  setPreview,
  setOpen,
  page,
  setPageSize,
  pageSize,
  setPage,
  isSoal,
  title,
  materi,
  setMateri,
  setNama_mapel,
  onPilihSemuaHasil,
  totalHasil,
}) => {
  const [memuatSemua, setMemuatSemua] = useState(false);
  const rows = data?.data?.rows || [];
  const terpilih = value?.soal || [];
  const idTerpilih = new Set(terpilih.map((s) => s.id));
  const jumlahDicentang = rows.filter((r) => idTerpilih.has(r.id)).length;
  const semuaDicentang = rows.length > 0 && jumlahDicentang === rows.length;
  const sebagianDicentang = jumlahDicentang > 0 && !semuaDicentang;

  const keSoal = (item) => ({
    id: item.id,
    jawaban: item.jawaban,
    materi: item.materi,
    point: item.point,
    soal: item.soal,
    tipe: item.tipe,
  });

  // Tambahkan soal tanpa duplikat (urutan soal yang sudah dipilih dipertahankan)
  const tambahSoal = (items) => {
    const baru = items.filter((it) => !idTerpilih.has(it.id)).map(keSoal);
    if (baru.length) setFieldValue(`payload[${index}]soal`, [...terpilih, ...baru]);
  };

  const toggleSemuaHalaman = () => {
    if (semuaDicentang) {
      const idHalaman = new Set(rows.map((r) => r.id));
      setFieldValue(
        `payload[${index}]soal`,
        terpilih.filter((s) => !idHalaman.has(s.id)),
      );
    } else {
      tambahSoal(rows);
    }
  };

  const pilihSemuaHasil = async () => {
    if (!onPilihSemuaHasil) return;
    setMemuatSemua(true);
    try {
      const semua = await onPilihSemuaHasil();
      tambahSoal(semua || []);
    } finally {
      setMemuatSemua(false);
    }
  };

  return (
    <>
      <section className="flex items-center justify-between">
        <h1 className="text-xl capitalize  font-bold font-poppins">{title}</h1>

        {!isSoal && (
          <>
            {" "}

          
            <Input
              placeholder="Cari"
              value={materi}
              icon="search"
              onChange={(e) => {
                setMateri(e.target.value);
              }}
            />
          </>
        )}
      </section>

      {rows.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 text-sm">
          <span className="text-gray-600">
            {isSoal ? (
              <>
                <b>{terpilih.length}</b> soal dipilih · total poin{" "}
                <b>
                  {terpilih.reduce((a, s) => a + (Number(s.point) || 0), 0)}
                </b>
              </>
            ) : (
              <>
                <b>{jumlahDicentang}</b> dari {rows.length} soal di halaman
                ini sudah dipilih
              </>
            )}
          </span>
          {isSoal ? (
            <Button
              type="button"
              size="mini"
              basic
              color="red"
              icon="trash alternate outline"
              content="Hapus semua"
              onClick={() => {
                if (window.confirm(`Hapus semua ${terpilih.length} soal yang dipilih?`)) {
                  setFieldValue(`payload[${index}]soal`, []);
                }
              }}
            />
          ) : (
            onPilihSemuaHasil &&
            totalHasil > rows.length && (
              <Button
                type="button"
                size="mini"
                color="teal"
                icon="check square outline"
                loading={memuatSemua}
                disabled={memuatSemua}
                content={`Pilih semua ${totalHasil} soal${materi ? " hasil pencarian" : ""}`}
                onClick={pilihSemuaHasil}
              />
            )
          )}
        </div>
      )}

      <Table celled selectable>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>
              <Checkbox
                title={
                  semuaDicentang
                    ? "Batalkan semua di halaman ini"
                    : "Pilih semua di halaman ini"
                }
                checked={semuaDicentang}
                indeterminate={sebagianDicentang}
                disabled={rows.length === 0}
                onChange={toggleSemuaHalaman}
              />
            </Table.HeaderCell>
            <Table.HeaderCell>No</Table.HeaderCell>
            {/* <Table.HeaderCell>Mata Pelajaran</Table.HeaderCell> */}
            {/* <Table.HeaderCell>Guru Pembuat</Table.HeaderCell> */}
            <Table.HeaderCell>Materi</Table.HeaderCell>
            <Table.HeaderCell>Tipe Soal</Table.HeaderCell>
            <Table.HeaderCell>Point</Table.HeaderCell>
            <Table.HeaderCell>View</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <TableLoading
            count={8}
            isLoading={isLoading}
            data={data?.data?.rows}
            messageEmpty={"Daftar Soal Tidak Ditemukan"}
          >
            {data?.data?.rows?.map((item, index2) => (
              <Table.Row key={index2}>
                <Table.Cell>
                  <Checkbox
                    checked={value.soal.some((item2) => item2.id === item.id)}
                    onChange={(e) => {
                      if (value.soal.some((item2) => item2.id === item.id)) {
                        let filtered = value.soal.filter(
                          (item3) => item3.id !== item.id
                        );

                        return setFieldValue(`payload[${index}]soal`, filtered);
                      }

                      let soal = [...value?.soal];
                      soal.push({
                        id: item.id,
                        jawaban: item.jawaban,
                        materi: item.materi,
                        point: item.point,
                        soal: item.soal,
                        tipe: item.tipe,
                      });

                      setFieldValue(`payload[${index}]soal`, soal);
                    }}
                  />
                </Table.Cell>
                <Table.Cell>{index2 + 1}</Table.Cell>
                {/* <Table.Cell>{item?.mapel?.nama_mapel}</Table.Cell> */}
                {/* <Table.Cell>{item?.teacher?.nama_guru}</Table.Cell> */}
                <Table.Cell>{item?.materi}</Table.Cell>
                <Table.Cell>{<LabelStatus status={item?.tipe} />}</Table.Cell>
                <Table.Cell>{item?.point}</Table.Cell>

                <Table.Cell>
                  <span className="flex items-center justify-center">
                    {" "}
                    <ViewButton
                      type="button"
                      color="teal"
                      size="md"
                      icon={() => <Icon name="laptop" />}
                      onClick={() => {
                        setPreview(item);
                        setOpen(true);
                      }}
                    />
                  </span>
                </Table.Cell>
              </Table.Row>
            ))}
          </TableLoading>
        </Table.Body>
      </Table>
      {!isSoal && (
        <PaginationTable
          page={page}
          pageSize={pageSize}
          setPageSize={setPageSize}
          setPage={setPage}
          totalPages={data?.data?.count}
        />
      )}
    </>
  );
};

export default TableSoal;
