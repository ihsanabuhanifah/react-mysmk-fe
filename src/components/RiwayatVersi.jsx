import React from "react";
import { Modal, Button } from "semantic-ui-react";
import changelog from "../changelog";
import { APP_VERSION } from "../utils/appVersion";

const LABEL = {
  baru: { teks: "Baru", kelas: "bg-green-100 text-green-800" },
  perbaikan: { teks: "Perbaikan", kelas: "bg-red-100 text-red-800" },
  peningkatan: { teks: "Peningkatan", kelas: "bg-blue-100 text-blue-800" },
};
const URUTAN = ["baru", "perbaikan", "peningkatan"];

const formatTanggal = (iso) => {
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch (e) {
    return iso;
  }
};

export default function RiwayatVersi({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} size="small" closeIcon>
      <Modal.Header>Riwayat Versi MySMK</Modal.Header>
      <Modal.Content scrolling>
        <div className="space-y-8">
          {changelog.map((rilis) => (
            <section key={rilis.versi}>
              <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="m-0 text-lg font-bold text-gray-800">v{rilis.versi}</h3>
                {rilis.versi === APP_VERSION && (
                  <span className="rounded-full bg-[#00BFBF] px-2 py-0.5 text-xs font-semibold text-white">
                    Versi ini
                  </span>
                )}
                <span className="text-sm text-gray-500">{formatTanggal(rilis.tanggal)}</span>
              </div>
              {rilis.judul && <p className="mb-3 text-sm text-gray-600">{rilis.judul}</p>}
              <ul className="space-y-2">
                {[...rilis.perubahan]
                  .sort((a, b) => URUTAN.indexOf(a.jenis) - URUTAN.indexOf(b.jenis))
                  .map((p, i) => {
                    const label = LABEL[p.jenis] || LABEL.peningkatan;
                    return (
                      <li key={i} className="flex items-start gap-3 text-sm leading-6 text-gray-700">
                        <span
                          className={`mt-0.5 w-24 shrink-0 rounded px-2 text-center text-xs font-semibold leading-5 ${label.kelas}`}
                        >
                          {label.teks}
                        </span>
                        <span>{p.teks}</span>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      </Modal.Content>
      <Modal.Actions>
        <Button onClick={onClose}>Tutup</Button>
      </Modal.Actions>
    </Modal>
  );
}
