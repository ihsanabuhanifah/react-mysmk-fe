import React from "react";
import { Button, Dropdown, Form, Input, Message, Modal, Table } from "semantic-ui-react";
import { useQuery, useQueryClient } from "react-query";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import LayoutPage from "../../../module/layoutPage";
import { TableLoading, AksiButton } from "../../../components";
import PaginationTable from "../../../components/PaginationTable";
import usePage from "../../../hook/usePage";
import useDebounce from "../../../hook/useDebounce";
import useList from "../../../hook/useList";
import { checkRole } from "../../../utils";
import { listTahunAjaran } from "../../../api/list";
import {
  getRingkasanKelas,
  listPindahSekolah,
  pindahKelasHandle,
} from "../../../api/guru/siswa";
import RiwayatKelasModal from "../daftar-siswa/RiwayatKelasModal";

// Siswa yang akunnya berstatus pindah sekolah. Admin bisa mengembalikan siswa
// ke kelas (mis. bila pencatatan pindah keliru); akun login otomatis aktif lagi.
export default function DaftarPindahSekolah() {
  const { page, pageSize, setPage, setPageSize } = usePage();
  const { roles } = useList();
  const isAdmin = checkRole(roles, "Admin") || checkRole(roles, "Super Administrator");
  const [keyword, setKeyword] = React.useState("");
  const debouncedKeyword = useDebounce(keyword, 500);
  const [taId, setTaId] = React.useState(null);
  const [riwayatId, setRiwayatId] = React.useState(null);
  const [kembalikan, setKembalikan] = React.useState(null); // baris siswa

  React.useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, taId, setPage]);

  const params = {
    page,
    pageSize,
    keyword: debouncedKeyword || undefined,
    ta_id: taId || undefined,
  };

  const { data, isLoading } = useQuery(
    ["siswa/pindah-sekolah", params],
    () => listPindahSekolah(params),
    { refetchOnWindowFocus: false, keepPreviousData: true, select: (r) => r.data }
  );

  const rows = data?.data?.rows || [];
  const ringkasan = data?.ringkasan || [];
  const totalSemua = ringkasan.reduce((a, r) => a + Number(r.jumlah), 0);

  return (
    <LayoutPage title="Siswa Pindah Sekolah">
      <RiwayatKelasModal studentId={riwayatId} onClose={() => setRiwayatId(null)} />
      {kembalikan && (
        <KembalikanModal siswa={kembalikan} onClose={() => setKembalikan(null)} />
      )}

      <p className="mb-4 text-sm text-gray-600">
        Siswa yang dicatat pindah sekolah. Akun login mereka dinonaktifkan dan tidak tercatat di
        kelas mana pun. Bila pencatatan keliru, admin dapat mengembalikan siswa ke kelas.
      </p>

      {/* Filter tahun ajaran saat pindah */}
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip active={!taId} label="Semua" jumlah={totalSemua} onClick={() => setTaId(null)} />
        {ringkasan
          .filter((r) => r.ta_id)
          .map((r) => (
            <Chip
              key={r.ta_id}
              active={Number(taId) === Number(r.ta_id)}
              label={`TA ${r.nama_tahun_ajaran || "-"}`}
              jumlah={r.jumlah}
              onClick={() => setTaId(r.ta_id)}
            />
          ))}
      </div>

      <div className="max-w-md">
        <Input
          fluid
          icon="search"
          iconPosition="left"
          placeholder="Cari nama, NIS, atau NISN..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>

      <Table celled selectable unstackable>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell collapsing>No</Table.HeaderCell>
            <Table.HeaderCell>Nama</Table.HeaderCell>
            <Table.HeaderCell>NIS / NISN</Table.HeaderCell>
            <Table.HeaderCell>Kelas Terakhir</Table.HeaderCell>
            <Table.HeaderCell>Sekolah Tujuan</Table.HeaderCell>
            <Table.HeaderCell>Tanggal Dicatat</Table.HeaderCell>
            <Table.HeaderCell>Dicatat Oleh</Table.HeaderCell>
            <Table.HeaderCell collapsing>Aksi</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <TableLoading
            count={8}
            isLoading={isLoading}
            data={rows}
            messageEmpty="Tidak ada siswa pindah sekolah pada filter ini"
          >
            {rows.map((r, i) => (
              <Table.Row key={r.student_id}>
                <Table.Cell>{(page - 1) * pageSize + i + 1}</Table.Cell>
                <Table.Cell className="font-medium">{r.nama_siswa}</Table.Cell>
                <Table.Cell>
                  {r.nis || "-"}
                  <div className="text-xs text-gray-500">{r.nisn || "-"}</div>
                </Table.Cell>
                <Table.Cell>
                  {r.dari_kelas || "-"}
                  {r.dari_ta && (
                    <div className="text-xs text-gray-500">
                      TA {r.dari_ta}
                      {r.dari_semester ? ` · Semester ${r.dari_semester}` : ""}
                    </div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {r.sekolah_tujuan || "-"}
                  {r.keterangan && r.keterangan !== `Pindah ke ${r.sekolah_tujuan}` && (
                    <div className="text-xs text-gray-500">{r.keterangan}</div>
                  )}
                </Table.Cell>
                <Table.Cell>
                  {r.tanggal_pindah ? dayjs(r.tanggal_pindah).format("DD MMM YYYY HH:mm") : "-"}
                </Table.Cell>
                <Table.Cell>{r.dicatat_oleh || "-"}</Table.Cell>
                <Table.Cell>
                  <div className="flex gap-1">
                    <AksiButton
                      color="grey"
                      icon="history"
                      title="Riwayat Kelas"
                      onClick={() => setRiwayatId(r.student_id)}
                    />
                    {isAdmin && (
                      <AksiButton
                        color="green"
                        icon="undo"
                        title="Kembalikan ke Kelas"
                        onClick={() => setKembalikan(r)}
                      />
                    )}
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </TableLoading>
        </Table.Body>
      </Table>

      <PaginationTable
        page={page}
        pageSize={pageSize}
        setPage={setPage}
        setPageSize={setPageSize}
        totalPages={data?.data?.count}
      />
    </LayoutPage>
  );
}

function KembalikanModal({ siswa, onClose }) {
  const queryClient = useQueryClient();
  const [kelasId, setKelasId] = React.useState(null);
  const [taId, setTaId] = React.useState(null);
  const [semester, setSemester] = React.useState("");
  const [keterangan, setKeterangan] = React.useState("Kembali / koreksi pencatatan pindah sekolah");
  const [submitting, setSubmitting] = React.useState(false);

  const { data: kelasList = [] } = useQuery(["siswa/kelas/ringkasan"], getRingkasanKelas, {
    refetchOnWindowFocus: false,
    select: (r) => (r.data?.data || []).filter((k) => !/alumni/i.test(k.nama_kelas || "")),
  });
  const { data: taList = [] } = useQuery(["list/tahun-ajaran"], listTahunAjaran, {
    refetchOnWindowFocus: false,
    select: (r) =>
      [...(r.data?.data || [])].sort((a, b) =>
        String(b.nama_tahun_ajaran).localeCompare(String(a.nama_tahun_ajaran))
      ),
  });

  // Pilih kelas -> isi otomatis TA & semester yang sedang dipakai kelas itu
  const pilihKelas = (id) => {
    setKelasId(id);
    const k = kelasList.find((x) => Number(x.id) === Number(id));
    if (k?.ta_id) setTaId(k.ta_id);
    if (k?.semester) setSemester(String(k.semester));
  };

  const valid = kelasId && taId && Number(semester) > 0;

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await pindahKelasHandle({
        student_ids: [siswa.student_id],
        kelas_id: kelasId,
        semester_baru: true,
        ta_id: taId,
        semester: Number(semester),
        keterangan: keterangan.trim() || undefined,
      });
      const dilewati = res.data?.dilewati || [];
      if (dilewati.length) {
        toast.warn(dilewati[0]?.alasan || "Siswa tidak dipindahkan");
      } else {
        toast.success(`${siswa.nama_siswa} dikembalikan ke kelas dan akunnya aktif lagi`);
      }
      queryClient.invalidateQueries("siswa/pindah-sekolah");
      queryClient.invalidateQueries("siswa/kelas/ringkasan");
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Gagal mengembalikan siswa");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open size="small" onClose={onClose} closeIcon>
      <Modal.Header>Kembalikan ke Kelas</Modal.Header>
      <Modal.Content>
        <Message info size="small">
          <b>{siswa.nama_siswa}</b> akan dimasukkan ke kelas tujuan dan akun loginnya diaktifkan
          kembali. Catatan pindah sekolah tetap tersimpan di riwayat kelas.
        </Message>
        <Form>
          <Form.Field required>
            <label>Kelas tujuan</label>
            <Dropdown
              selection
              search
              placeholder="Pilih kelas"
              value={kelasId}
              options={kelasList.map((k) => ({
                key: k.id,
                value: k.id,
                text: `${k.nama_kelas} (${k.jumlah_siswa} siswa)`,
              }))}
              onChange={(_, d) => pilihKelas(d.value)}
            />
          </Form.Field>
          <Form.Group widths="equal">
            <Form.Field required>
              <label>Tahun ajaran</label>
              <Dropdown
                selection
                placeholder="Pilih tahun ajaran"
                value={taId}
                options={taList.map((t) => ({
                  key: t.id,
                  value: t.id,
                  text: t.nama_tahun_ajaran,
                }))}
                onChange={(_, d) => setTaId(d.value)}
              />
            </Form.Field>
            <Form.Input
              required
              type="number"
              min={1}
              label="Semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
          </Form.Group>
          <Form.Input
            label="Keterangan"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />
        </Form>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onClose} disabled={submitting}>
          Batal
        </Button>
        <Button color="green" onClick={submit} loading={submitting} disabled={!valid || submitting}>
          Kembalikan
        </Button>
      </Modal.Actions>
    </Modal>
  );
}

function Chip({ active, label, jumlah, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition ${
        active
          ? "border-[#18a558] bg-[#18a558] text-white"
          : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
      }`}
    >
      {label}
      <span
        className={`rounded-full px-2 text-xs font-semibold ${
          active ? "bg-white text-[#00A0A0]" : "bg-gray-100 text-gray-600"
        }`}
      >
        {jumlah}
      </span>
    </button>
  );
}
