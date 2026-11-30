import React from "react";
import clsx from "clsx";
import { MdGrade, MdTrendingDown, MdReplay, MdAssignmentLate } from "react-icons/md";
import { HalamanKepsek, Kartu, Kosong, Stat, Tabel, Th, Td } from "./ui";
import { GrafikMapel, GrafikSebaran } from "./grafik";

export default function Hasil() {
  return (
    <HalamanKepsek judul="Hasil Asesmen" deskripsi="Nilai final per mata pelajaran, sebaran nilai, dan remedial.">
      {(data) => {
        const r = data.ringkasan;
        const ada = data.hasilMapel.filter((m) => m.rata_rata !== null);
        const persenTuntas = r.dinilai ? Math.round(((r.dinilai - r.bawah_kkm) / r.dinilai) * 100) : null;
        return (
          <>
            <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Stat icon={<MdGrade />} label="Rata-rata nilai" value={r.rata_rata ?? "–"} sub={`${r.dinilai} nilai final`} aksen="blue" />
              <Stat
                icon={<MdTrendingDown />}
                label="Di bawah KKM"
                value={r.bawah_kkm}
                sub={persenTuntas === null ? "–" : `${persenTuntas}% nilai tuntas`}
                aksen="purple"
              />
              <Stat icon={<MdReplay />} label="Remedial diberikan" value={r.remedial} sub={`${r.remedial_selesai} sudah dikerjakan ulang`} aksen="teal" />
              <Stat
                icon={<MdAssignmentLate />}
                label="Perlu remedial"
                value={r.perlu_remedial}
                sub="di bawah KKM, belum diberi remedial"
                aksen={r.perlu_remedial ? "red" : "green"}
              />
            </section>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
              <Kartu className="xl:col-span-2" judul="Sebaran nilai" deskripsi="Jumlah nilai final per rentang.">
                {r.dinilai ? <GrafikSebaran sebaran={data.sebaran} kkm={data.kkm} /> : <Kosong teks="Belum ada nilai final." />}
              </Kartu>
              <Kartu className="xl:col-span-3" judul="Rata-rata nilai per mapel" deskripsi={`Garis putus-putus menandai KKM ${data.kkm}.`}>
                {ada.length ? <GrafikMapel rows={ada} kkm={data.kkm} /> : <Kosong teks="Belum ada nilai final untuk asesmen ini." />}
              </Kartu>
            </div>

            <Kartu judul="Rincian per mapel" deskripsi="Diurutkan dari persentase di bawah KKM tertinggi.">
              <Tabel
                kepala={
                  <>
                    <Th>Mapel</Th>
                    <Th kanan>Nilai masuk</Th>
                    <Th kanan>Rata-rata</Th>
                    <Th>Di bawah KKM</Th>
                    <Th kanan>Remedial</Th>
                    <Th kanan>Perlu remedial</Th>
                    <Th kanan>Belum dinilai</Th>
                  </>
                }
              >
                {data.hasilMapel.map((m) => (
                  <tr key={m.mapel}>
                    <Td>
                      <p className="m-0 font-semibold text-gray-800">{m.mapel}</p>
                      <p className="m-0 text-xs text-gray-500">{m.ujian} ujian</p>
                    </Td>
                    <Td kanan>{m.dinilai}</Td>
                    <Td kanan className={clsx("font-bold", m.rata_rata !== null && m.rata_rata < data.kkm ? "text-red-600" : "text-gray-800")}>
                      {m.rata_rata ?? "–"}
                    </Td>
                    <Td>
                      {m.persen_bawah_kkm === null ? (
                        <span className="text-gray-400">–</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                            <div className="h-full rounded-full bg-red-500" style={{ width: `${m.persen_bawah_kkm}%` }} />
                          </div>
                          <span className="whitespace-nowrap text-xs text-gray-600">
                            {m.persen_bawah_kkm}% · {m.bawah_kkm}
                          </span>
                        </div>
                      )}
                    </Td>
                    <Td kanan className={m.remedial ? "text-gray-800" : "text-gray-400"}>
                      {m.remedial ? (
                        <span>
                          {m.remedial} <span className="text-xs text-gray-500">({m.remedial_selesai} selesai)</span>
                        </span>
                      ) : (
                        0
                      )}
                    </Td>
                    <Td kanan className={m.perlu_remedial ? "font-bold text-red-600" : "text-gray-400"}>{m.perlu_remedial}</Td>
                    <Td kanan className={m.belum_dinilai ? "font-bold text-red-600" : "text-gray-400"}>{m.belum_dinilai}</Td>
                  </tr>
                ))}
              </Tabel>
            </Kartu>
          </>
        );
      }}
    </HalamanKepsek>
  );
}
