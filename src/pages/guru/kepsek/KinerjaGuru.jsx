import React from "react";
import { MdPeople, MdAssignmentTurnedIn, MdQuiz } from "react-icons/md";
import { HalamanKepsek, Kartu, Stat, Tabel, Th, Td, formatTanggal, namaJenis } from "./ui";

export default function KinerjaGuru() {
  return (
    <HalamanKepsek judul="Kinerja Guru" deskripsi="Persiapan asesmen per guru: ujian yang dibuat, penilaian, dan aktivitas bank soal.">
      {(data) => {
        const guru = data.guru;
        const maksSoal = Math.max(1, ...guru.map((g) => g.soal_30_hari));
        const totalSoal30 = guru.reduce((a, g) => a + g.soal_30_hari, 0);
        return (
          <>
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat icon={<MdPeople />} label="Guru aktif" value={data.ringkasan.guru_aktif} aksen="teal" />
              <Stat
                icon={<MdAssignmentTurnedIn />}
                label={`Sudah membuat ujian ${namaJenis(data.jenis)}`}
                value={data.ringkasan.guru_membuat_ujian}
                sub={`${data.ringkasan.guru_aktif - data.ringkasan.guru_membuat_ujian} guru belum`}
                aksen="blue"
              />
              <Stat icon={<MdQuiz />} label="Soal dibuat 30 hari terakhir" value={totalSoal30} aksen="purple" />
            </section>

            <Kartu judul="Rincian per guru" deskripsi="Diurutkan dari jumlah ujian terbanyak. Guru tanpa ujian dan tanpa soal baru tampil paling bawah.">
              <Tabel
                kepala={<><Th>Guru</Th><Th kanan>Ujian</Th><Th kanan>Kelas</Th><Th kanan>Draft</Th><Th kanan>Belum dinilai</Th><Th>Soal 30 hari</Th><Th>Soal terakhir</Th></>}
              >
                {guru.map((g) => {
                  const pasif = g.ujian === 0 && g.soal_30_hari === 0;
                  return (
                    <tr key={g.id} className={pasif ? "bg-gray-50" : undefined}>
                      <Td className={pasif ? "text-gray-500" : "font-semibold text-gray-800"}>{g.nama_guru}</Td>
                      <Td kanan className={g.ujian ? "font-bold text-blue-700" : "text-gray-400"}>{g.ujian}</Td>
                      <Td kanan className="text-gray-700">{g.kelas || "–"}</Td>
                      <Td kanan className={g.draft ? "font-semibold text-orange-600" : "text-gray-400"}>{g.draft}</Td>
                      <Td kanan className={g.belum_dinilai ? "font-bold text-red-600" : "text-gray-400"}>{g.belum_dinilai}</Td>
                      <Td>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-purple-500" style={{ width: `${(g.soal_30_hari / maksSoal) * 100}%` }} />
                          </div>
                          <span className="w-8 text-right text-xs font-semibold text-gray-700">{g.soal_30_hari}</span>
                        </div>
                      </Td>
                      <Td className="whitespace-nowrap text-gray-600">{formatTanggal(g.soal_terakhir)}</Td>
                    </tr>
                  );
                })}
              </Tabel>
            </Kartu>
          </>
        );
      }}
    </HalamanKepsek>
  );
}
