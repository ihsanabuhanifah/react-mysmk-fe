import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Cell, LabelList } from "recharts";
import { C, sumbu, TooltipIsi, Penanda } from "./ui";

const tinggiUntuk = (n) => Math.max(140, n * 38 + 40);

// Lebar label sumbu kiri menyesuaikan layar: di HP label terlalu lebar membuat batang terjepit
const diHP = () => typeof window !== "undefined" && window.innerWidth < 640;
const lebarLabel = (asal) => (diHP() ? Math.min(asal, 120) : asal);
const panjangLabel = (lebar) => (lebar >= 260 ? 38 : Math.floor(lebar / 7.5));

// Nama panjang dipotong agar sumbu tidak memakan grafik; nama lengkap tetap di tooltip
const pendek = (s, maks = 38) => (String(s).length > maks ? `${String(s).slice(0, maks - 1)}…` : s);

/** Batang mendatar bertumpuk: jumlah ujian per kelas (dibuka + draft). */
export function GrafikKelas({ kelas }) {
  const data = kelas.map((k) => ({ nama: k.nama_kelas, Dibuka: k.dibuka, Draft: k.draft, kosong: k.jumlah_ujian === 0 }));
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4">
        <Penanda warna={C.dibuka} teks="Dibuka" />
        <Penanda warna={C.draft} teks="Draft" />
        <span className="flex items-center gap-1.5 text-xs text-gray-600">
          <span className="font-bold" style={{ color: C.kritis }}>Nama merah</span> = belum ada ujian
        </span>
      </div>
      <ResponsiveContainer width="100%" height={tinggiUntuk(data.length)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke={C.grid} />
          <XAxis type="number" allowDecimals={false} tick={sumbu} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="nama"
            width={lebarLabel(260)}
            axisLine={false}
            tickLine={false}
            tick={({ x, y, payload }) => {
              const kosong = data.find((d) => d.nama === payload.value)?.kosong;
              return (
                <text x={x - 4} y={y} dy={4} textAnchor="end" fontSize={12} fill={kosong ? C.kritis : C.teks} fontWeight={kosong ? 700 : 400}>
                  {pendek(payload.value, panjangLabel(lebarLabel(260)))}
                </text>
              );
            }}
          />
          <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<TooltipIsi satuan=" ujian" />} />
          <Bar dataKey="Dibuka" stackId="u" fill={C.dibuka} stroke="#fff" strokeWidth={2} barSize={20} />
          <Bar dataKey="Draft" stackId="u" fill={C.draft} stroke="#fff" strokeWidth={2} barSize={20} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Batang mendatar: rata-rata nilai per mapel; garis putus-putus = KKM. */
export function GrafikMapel({ rows, kkm, lebarNama = 260 }) {
  const data = rows.map((m) => ({ nama: m.mapel, "Rata-rata": m.rata_rata }));
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4">
        <Penanda warna={C.nilai} teks="Rata-rata ≥ KKM" />
        <Penanda warna={C.kritis} teks="Di bawah KKM" />
        <Penanda warna={C.teks2} teks={`KKM ${kkm}`} garis />
      </div>
      <ResponsiveContainer width="100%" height={tinggiUntuk(data.length)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 44, bottom: 0, left: 0 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke={C.grid} />
          <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={sumbu} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="nama"
            width={lebarLabel(lebarNama)}
            axisLine={false}
            tickLine={false}
            tick={({ x, y, payload }) => (
              <text x={x - 4} y={y} dy={4} textAnchor="end" fontSize={12} fill={C.teks}>
                {pendek(payload.value, panjangLabel(lebarLabel(lebarNama)))}
              </text>
            )}
          />
          <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<TooltipIsi />} />
          <ReferenceLine x={kkm} stroke={C.teks2} strokeDasharray="4 4" />
          <Bar dataKey="Rata-rata" barSize={20} radius={[0, 4, 4, 0]}>
            {data.map((d) => (
              <Cell key={d.nama} fill={d["Rata-rata"] < kkm ? C.kritis : C.nilai} />
            ))}
            <LabelList dataKey="Rata-rata" position="right" style={{ fontSize: 12, fill: C.teks, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Kolom tegak: jumlah nilai per rentang (≥ KKM biru, < KKM merah). */
export function GrafikSebaran({ sebaran, kkm }) {
  const data = sebaran.map((s) => ({ nama: s.rentang, Nilai: s.jumlah, lulus: s.lulus }));
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4">
        <Penanda warna={C.nilai} teks={`Tuntas (≥ ${kkm})`} />
        <Penanda warna={C.kritis} teks={`Belum tuntas (< ${kkm})`} />
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 20, right: 8, bottom: 0, left: -16 }} barCategoryGap="25%">
          <CartesianGrid vertical={false} stroke={C.grid} />
          <XAxis dataKey="nama" tick={{ ...sumbu, fill: C.teks }} axisLine={{ stroke: C.grid }} tickLine={false} />
          <YAxis allowDecimals={false} tick={sumbu} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "rgba(0,0,0,0.04)" }} content={<TooltipIsi satuan=" nilai" />} />
          <Bar dataKey="Nilai" maxBarSize={56} radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.nama} fill={d.lulus ? C.nilai : C.kritis} />
            ))}
            <LabelList dataKey="Nilai" position="top" style={{ fontSize: 12, fill: C.teks, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
