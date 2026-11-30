import React, { useState } from "react";
import clsx from "clsx";
import { MdExpandMore, MdExpandLess } from "react-icons/md";
import { HalamanKepsek, Kartu, StatusUjian, Tabel, Th, Td, formatJadwal, namaJenis } from "./ui";
import { GrafikKelas } from "./grafik";

export default function Kesiapan() {
  const [buka, setBuka] = useState({});
  return (
    <HalamanKepsek
      judul="Kesiapan Ujian"
      deskripsi="Ujian yang sudah dibuat per kelas. Jadwal pelajaran tidak tercatat di MySMK, jadi kelengkapan mapel dicocokkan sendiri."
    >
      {(data) => (
        <>
          <Kartu judul={`Jumlah ujian ${namaJenis(data.jenis)} per kelas`} deskripsi="Kelas tanpa ujian atau dengan ujian paling sedikit ada di atas.">
            <GrafikKelas kelas={data.kelas} />
          </Kartu>

          <Kartu judul="Rincian per kelas" deskripsi="Klik kelas untuk melihat mapel, guru, status, jumlah soal, dan jadwal.">
            <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200">
              {data.kelas.map((k) => {
                const terbuka = !!buka[k.id];
                const kosong = k.jumlah_ujian === 0;
                return (
                  <div key={k.id}>
                    <button
                      type="button"
                      disabled={kosong}
                      onClick={() => setBuka((b) => ({ ...b, [k.id]: !b[k.id] }))}
                      className={clsx(
                        "flex w-full items-center justify-between gap-3 px-4 py-3 text-left",
                        kosong ? "cursor-default bg-red-50" : terbuka ? "bg-gray-50" : "bg-white hover:bg-gray-50"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="m-0 font-semibold text-gray-800">{k.nama_kelas}</p>
                        {k.siswa !== null && <p className="m-0 text-xs text-gray-500">{k.siswa} siswa aktif</p>}
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-sm">
                        {kosong ? (
                          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">Belum ada ujian</span>
                        ) : (
                          <>
                            {k.dibuka > 0 && <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700">{k.dibuka} dibuka</span>}
                            {k.draft > 0 && <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">{k.draft} draft</span>}
                            {terbuka ? <MdExpandLess className="h-5 w-5 text-gray-400" /> : <MdExpandMore className="h-5 w-5 text-gray-400" />}
                          </>
                        )}
                      </div>
                    </button>
                    {terbuka && !kosong && (
                      <div className="bg-gray-50 px-4 pb-4">
                        <Tabel kepala={<><Th>Mapel</Th><Th>Guru</Th><Th>Status</Th><Th kanan>Soal</Th><Th>Jadwal</Th></>}>
                          {k.ujian.map((u) => (
                            <tr key={u.id} className="bg-white">
                              <Td className="font-medium text-gray-800">{u.mapel}</Td>
                              <Td className="text-gray-600">{u.guru}</Td>
                              <Td><StatusUjian status={u.status} /></Td>
                              <Td kanan className={u.jumlah_soal === 0 ? "font-semibold text-red-600" : "text-gray-700"}>{u.jumlah_soal}</Td>
                              <Td className="whitespace-nowrap text-gray-600">{formatJadwal(u.mulai)}</Td>
                            </tr>
                          ))}
                        </Tabel>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Kartu>
        </>
      )}
    </HalamanKepsek>
  );
}
