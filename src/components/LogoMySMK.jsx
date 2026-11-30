import React from "react";

// Logo MySMK (SVG) — ikon "M" seperti favicon + wordmark Montserrat ExtraBold Italic.
// tema: "hijau" (siswa & wali, warna logo) | "teal" (guru).
// varian: "lengkap" | "ikon".
const TEMA = {
  hijau: { tua: "#0f6b38", muda: "#18a558", pucat: "#8fd4ab" },
  teal: { tua: "#006d6d", muda: "#00BFBF", pucat: "#80DFDF" },
};
const AKSEN = "#f9a825"; // kuning (garis bawah, sama seperti favicon)

// Ikon = favicon: kotak bersudut bulat + huruf M putih tebal + garis kuning di bawah.
export function IkonMySMK({ tema = "hijau", ukuran = 40, className }) {
  const w = TEMA[tema] || TEMA.hijau;
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 48 48" className={className} role="img" aria-label="MySMK">
      <rect width="48" height="48" rx="11" fill={w.muda} />
      <polygon
        points="11.5,32 11.5,11 17.5,11 24,21.5 30.5,11 36.5,11 36.5,32 31,32 31,20 25.7,28.2 22.3,28.2 17,20 17,32"
        fill="#fff"
      />
      <rect x="12.5" y="36" width="23" height="3.4" rx="1.7" fill={AKSEN} />
    </svg>
  );
}

// ringkas: tanpa tulisan "by SMK Madinatul Quran" (header HP yang sempit)
export default function LogoMySMK({ tema = "hijau", varian = "lengkap", ukuran = 40, ringkas = false, className = "" }) {
  const w = TEMA[tema] || TEMA.hijau;
  if (varian === "ikon") return <IkonMySMK tema={tema} ukuran={ukuran} className={className} />;
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <IkonMySMK tema={tema} ukuran={ringkas ? ukuran * 0.8 : ukuran} />
      <span className="flex flex-col leading-none">
        <span
          className="whitespace-nowrap uppercase"
          style={{
            fontFamily: "Montserrat, Poppins, sans-serif",
            fontStyle: "italic",
            fontWeight: 800,
            fontSize: ukuran * 0.6,
            letterSpacing: "-0.01em",
          }}
        >
          <span style={{ color: w.tua }}>My</span>
          <span style={{ color: w.muda }}>SMK</span>
        </span>
        {!ringkas && (
          <span
            className="mt-1 whitespace-nowrap font-semibold text-gray-500"
            style={{ fontSize: Math.max(ukuran * 0.19, 8), letterSpacing: "0.12em" }}
          >
            <span className="italic" style={{ letterSpacing: 0 }}>by </span>
            <span className="uppercase">SMK Madinatul Quran</span>
          </span>
        )}
      </span>
    </span>
  );
}
