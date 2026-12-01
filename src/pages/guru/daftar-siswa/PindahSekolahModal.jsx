import React from "react";
import { Button, Form, Message, Modal } from "semantic-ui-react";
import { useQueryClient } from "react-query";
import { toast } from "react-toastify";
import { pindahKelasHandle } from "../../../api/guru/siswa";

// Catat siswa pindah sekolah langsung dari Daftar Siswa.
// rows: baris rombel (kelas_students) yang berisi siswa & kelas.
export default function PindahSekolahModal({ rows, onClose, onDone }) {
  const queryClient = useQueryClient();
  const [sekolahTujuan, setSekolahTujuan] = React.useState("");
  const [keterangan, setKeterangan] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const open = rows.length > 0;

  React.useEffect(() => {
    if (open) {
      setSekolahTujuan("");
      setKeterangan("");
    }
  }, [open]);

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await pindahKelasHandle({
        student_ids: rows.map((r) => r.student_id || r.siswa?.id),
        pindah_sekolah: true,
        sekolah_tujuan: sekolahTujuan.trim(),
        keterangan: keterangan.trim() || undefined,
      });
      const dilewati = res.data?.dilewati || [];
      toast.success(res.data?.msg || "Siswa dicatat pindah sekolah");
      if (dilewati.length) {
        toast.warn(
          `${dilewati.length} siswa dilewati: ${dilewati
            .map((d) => `${d.nama_siswa || d.student_id} (${d.alasan})`)
            .join(", ")}`
        );
      }
      queryClient.invalidateQueries("siswa/list");
      queryClient.invalidateQueries("siswa/kelas/ringkasan");
      queryClient.invalidateQueries("siswa/pindah-sekolah");
      onDone?.();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Gagal mencatat pindah sekolah");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal size="tiny" open={open} onClose={() => !submitting && onClose()}>
      <Modal.Header>Pindah Sekolah</Modal.Header>
      <Modal.Content scrolling>
        <p>
          Catat <b>{rows.length} siswa</b> berikut pindah ke sekolah lain:
        </p>
        <ul className="mt-2 list-disc pl-5">
          {rows.map((r) => (
            <li key={r.id}>
              {r.siswa?.nama_siswa}{" "}
              <span className="text-gray-500">({r.kelas?.nama_kelas})</span>
            </li>
          ))}
        </ul>
        <Message warning size="small">
          Siswa keluar dari kelas, tercatat di menu <b>Siswa Pindah Sekolah</b>, dan{" "}
          <b>akunnya dinonaktifkan</b> (tidak bisa login). Bila keliru, admin dapat
          mengembalikannya dari menu tersebut.
        </Message>
        <Form>
          <Form.Input
            required
            label="Sekolah tujuan"
            placeholder="Nama sekolah tujuan"
            value={sekolahTujuan}
            onChange={(e) => setSekolahTujuan(e.target.value)}
          />
          <Form.Input
            label="Keterangan (opsional)"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />
        </Form>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onClose} disabled={submitting}>
          Batal
        </Button>
        <Button
          color="red"
          loading={submitting}
          disabled={!sekolahTujuan.trim() || submitting}
          onClick={submit}
        >
          Ya, Catat Pindah Sekolah
        </Button>
      </Modal.Actions>
    </Modal>
  );
}
