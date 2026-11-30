import React from "react";
import { Modal } from "semantic-ui-react";
import { MdClose } from "react-icons/md";
import { useGetHasilBelajarDetail } from "../../../api/siswa/hasil_belajar";
import LoadingKonten from "../../../components/LoadingKonten";
import { ikonMapel } from "../../../utils/ikonMapel";
import TabelDetailRapor from "./TabelDetailRapor";

/** Rincian nilai satu mapel di Rapor, tampil sebagai modal (tanpa pindah halaman). */
export default function ModalDetailRapor({ item, onClose }) {
  const idMapel = item?.mapel?.id;
  const taId = item?.tahun_ajaran?.id;
  const { data, isLoading } = useGetHasilBelajarDetail(idMapel, taId);
  const Ikon = ikonMapel(item?.mapel?.nama_mapel);

  return (
    <Modal open={!!item} onClose={onClose} size="large" closeOnDimmerClick>
      <div className="tema-siswa">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f6ee] text-[#18a558]">
              <Ikon size={20} />
            </span>
            <div className="min-w-0">
              <p className="m-0 truncate text-lg font-bold text-gray-900">{item?.mapel?.nama_mapel}</p>
              <p className="m-0 text-sm text-gray-600">
                Rincian nilai · {item?.kelas?.nama_kelas} · {item?.tahun_ajaran?.nama_tahun_ajaran}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Tutup"
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            <MdClose size={24} />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-5">
          {isLoading ? <LoadingKonten className="min-h-[200px]" /> : <TabelDetailRapor data={data} isLoading={isLoading} />}
        </div>
      </div>
    </Modal>
  );
}
