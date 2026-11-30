import React, { useState } from "react";
import clsx from "clsx";
import { HalamanKepsek, Kartu, Kosong, Tabel, Th, Td } from "./ui";

const MEDALI = [
  "bg-yellow-400 text-yellow-900", // 1
  "bg-gray-300 text-gray-800", // 2
  "bg-orange-300 text-orange-900", // 3
];

export default function Siswa() {
  const [kelas, setKelas] = useState("");
  return (
    <HalamanKepsek judul="Nilai Siswa" deskripsi="Siswa dengan nilai tertinggi dan siswa yang perlu perhatian pada asesmen ini.">
      {(data) => {
        const daftarKelas = [...new Set(data.perhatian.map((s) => s.nama_kelas))].sort();
        const perhatian = data.perhatian.filter((s) => !kelas || s.nama_kelas === kelas);
        return (
          <>
            <Kartu
              judul="10 nilai rata-rata tertinggi"
              deskripsi={`Dihitung dari nilai final. Hanya siswa yang mengikuti minimal ${data.minUjianTerbaik} ujian, agar adil.`}
            >
              {data.terbaik.length === 0 ? (
                <Kosong teks="Belum ada nilai final." />
              ) : (
                <Tabel kepala={<><Th>#</Th><Th>Siswa</Th><Th>Kelas</Th><Th kanan>Rata-rata</Th><Th kanan>Tertinggi</Th><Th kanan>Tuntas</Th></>}>
                  {data.terbaik.map((s, i) => (
                    <tr key={s.id} className={i < 3 ? "bg-yellow-50/40" : undefined}>
                      <Td>
                        <span
                          className={clsx(
                            "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                            MEDALI[i] || "bg-gray-100 text-gray-600"
                          )}
                        >
                          {i + 1}
                        </span>
                      </Td>
                      <Td className="font-semibold text-gray-800">{s.nama_siswa}</Td>
                      <Td className="text-gray-600">{s.nama_kelas}</Td>
                      <Td kanan className="text-base font-bold text-blue-700">{s.rata_rata}</Td>
                      <Td kanan className="text-gray-700">{s.tertinggi}</Td>
                      <Td kanan className="whitespace-nowrap text-gray-600">
                        {s.lulus_kkm}/{s.jumlah_ujian} ujian
                      </Td>
                    </tr>
                  ))}
                </Tabel>
              )}
            </Kartu>

            <Kartu
              judul={`Perlu perhatian · ${perhatian.length} siswa`}
              deskripsi={`Nilai di bawah KKM (${data.kkm}) pada 2 ujian atau lebih.`}
              aksi={
                daftarKelas.length > 1 && (
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700"
                  >
                    <option value="">Semua kelas</option>
                    {daftarKelas.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                )
              }
            >
              {perhatian.length === 0 ? (
                <Kosong teks="Tidak ada siswa yang di bawah KKM pada 2 ujian atau lebih." />
              ) : (
                <Tabel kepala={<><Th>Siswa</Th><Th>Kelas</Th><Th kanan>Ujian &lt; KKM</Th><Th kanan>Rata-rata</Th><Th>Mapel</Th></>}>
                  {perhatian.map((s) => (
                    <tr key={s.id}>
                      <Td className="font-semibold text-gray-800">{s.nama_siswa}</Td>
                      <Td className="text-gray-600">{s.nama_kelas}</Td>
                      <Td kanan>
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">{s.jumlah_bawah_kkm}</span>
                      </Td>
                      <Td kanan className={clsx("font-semibold", s.rata_rata < data.kkm ? "text-red-600" : "text-gray-800")}>{s.rata_rata}</Td>
                      <Td className="max-w-xs text-gray-600">{s.mapel}</Td>
                    </tr>
                  ))}
                </Tabel>
              )}
            </Kartu>
          </>
        );
      }}
    </HalamanKepsek>
  );
}
