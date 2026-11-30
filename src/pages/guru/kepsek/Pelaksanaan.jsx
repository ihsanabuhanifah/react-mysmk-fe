import React from "react";
import clsx from "clsx";
import { HalamanKepsek, Kartu, Kosong, Penanda, Progres, StatusUjian, Tabel, Th, Td, C, formatJadwal } from "./ui";

const LABEL_WAKTU = {
  berjalan: { teks: "Berjalan", kelas: "bg-orange-100 text-orange-700" },
  hari_ini: { teks: "Hari ini", kelas: "bg-teal-100 text-teal-700" },
  terjadwal: { teks: "Terjadwal", kelas: "bg-gray-100 text-gray-600" },
  lewat: { teks: "Sudah lewat", kelas: "bg-gray-100 text-gray-600" },
};

function TabelUjian({ ujian }) {
  return (
    <Tabel kepala={<><Th>Mapel · Kelas</Th><Th>Guru</Th><Th>Jadwal</Th><Th>Progres siswa</Th><Th kanan>Belum dinilai</Th></>}>
      {ujian.map((u) => {
        const w = LABEL_WAKTU[u.waktu] || LABEL_WAKTU.terjadwal;
        return (
          <tr key={u.id}>
            <Td>
              <p className="m-0 font-semibold text-gray-800">{u.mapel}</p>
              <p className="m-0 text-xs text-gray-500">{u.nama_kelas}</p>
            </Td>
            <Td className="text-gray-600">{u.guru}</Td>
            <Td className="whitespace-nowrap">
              <p className="m-0 text-gray-700">{formatJadwal(u.mulai)}</p>
              <div className="mt-1 flex gap-1">
                <span className={clsx("rounded-full px-2 py-0.5 text-xs font-semibold", w.kelas)}>{w.teks}</span>
                <StatusUjian status={u.status} />
              </div>
            </Td>
            <Td><Progres u={u} /></Td>
            <Td kanan className={u.belum_dinilai ? "text-base font-bold text-red-600" : "text-gray-400"}>{u.belum_dinilai}</Td>
          </tr>
        );
      })}
    </Tabel>
  );
}

export default function Pelaksanaan() {
  return (
    <HalamanKepsek judul="Pelaksanaan Ujian" deskripsi="Pantau ujian yang sedang berjalan dan jawaban yang menunggu dinilai guru.">
      {(data) => {
        const semua = data.kelas.flatMap((k) => k.ujian);
        const aktif = semua.filter((u) => ["berjalan", "hari_ini"].includes(u.waktu));
        const belumDinilai = semua.filter((u) => u.belum_dinilai > 0).sort((a, b) => b.belum_dinilai - a.belum_dinilai);
        const sudahLewat = semua.filter((u) => u.waktu === "lewat").sort((a, b) => b.mulai.localeCompare(a.mulai));
        return (
          <>
            <div className="flex flex-wrap gap-4 px-1">
              <Penanda warna={C.selesai} teks="Selesai" />
              <Penanda warna={C.mengerjakan} teks="Sedang mengerjakan" />
              <Penanda warna={C.belum} teks="Belum mulai" />
            </div>

            <Kartu judul="Hari ini & sedang berjalan">
              {aktif.length ? <TabelUjian ujian={aktif} /> : <Kosong teks="Tidak ada ujian hari ini." />}
            </Kartu>

            <Kartu judul="Menunggu dinilai guru" deskripsi="Ujian dengan jawaban essay / live coding yang belum diberi poin. Nilai siswa belum final sampai dinilai.">
              {belumDinilai.length ? <TabelUjian ujian={belumDinilai} /> : <Kosong teks="Semua jawaban sudah dinilai." />}
            </Kartu>

            <Kartu judul="Ujian yang sudah lewat">
              {sudahLewat.length ? <TabelUjian ujian={sudahLewat} /> : <Kosong teks="Belum ada ujian yang selesai." />}
            </Kartu>
          </>
        );
      }}
    </HalamanKepsek>
  );
}
