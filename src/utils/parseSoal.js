import axios, { syncToken } from "../api/axiosClient";

// Parser teks hasil OCR menjadi soal, sesuai tipe soal yang dipilih guru.
// Dulu dikerjakan backend (POST /soal/image); sekarang seluruhnya di browser.
//
// Format teks yang dikenali (contoh):
//   Pertanyaan ... (boleh beberapa baris)
//   A. pilihan / pernyataan       (A-E, atau 1-5 untuk MTF)
//   B. ...
//   Jawaban: C            -> PG
//   Jawaban: A, C, D      -> MP
//   Jawaban: Benar        -> TF   (Benar/Salah, B/S, True/False)
//   Jawaban: B, S, B      -> MTF  (urut sesuai pernyataan)
// Untuk MTF, kunci juga boleh ditulis di akhir pernyataan: "... (Benar)" / "... - S".

const HURUF = ["A", "B", "C", "D", "E"];

// Baris pilihan berhuruf. Pemisah spasi diizinkan karena OCR sering
// kehilangan titik (sama dengan parser backend lama).
const PILIHAN_HURUF = /^\s*([A-Ea-e])\s*[.)\-:\s]\s*(.*)$/;
// Pernyataan MTF boleh juga bernomor 1-5.
const PILIHAN_NOMOR = /^\s*([1-5])\s*[.)]\s*(.*)$/;
const BARIS_JAWABAN = /^\s*(?:kunci(?:\s*jawaban)?|jawaban(?:\s*benar)?)\s*[:=\-]?\s*(.+)$/i;
// Kunci di akhir pernyataan MTF: "(Benar)", "[S]", "- Salah", "→ B"
const KUNCI_INLINE =
  /\s*(?:[([]\s*(benar|salah|true|false|b|s)\s*[)\]]|(?:-|–|—|→|=>|:)\s*(benar|salah|true|false|b|s))\s*$/i;

const nilaiTF = (token) => {
  const t = String(token || "").trim().toLowerCase();
  if (["benar", "b", "true", "t", "ya", "y"].includes(t)) return "true";
  if (["salah", "s", "false", "f", "tidak"].includes(t)) return "false";
  return null;
};

const pecahToken = (teks) =>
  String(teks || "")
    .split(/[\s,;/&|]+|\bdan\b/i)
    .map((x) => x.trim())
    .filter(Boolean);

function pecahBaris(text, { nomor = false } = {}) {
  const lines = String(text || "").replace(/\r/g, "").split("\n");
  const pertanyaan = [];
  const pilihan = []; // [{ huruf, teks }]
  let jawabanMentah = "";
  let current = null;

  for (const original of lines) {
    const line = original.trim();

    // baris setelah kunci jawaban biasanya sisa/derau OCR -> abaikan
    if (jawabanMentah) continue;

    const j = line.match(BARIS_JAWABAN);
    if (j) {
      jawabanMentah = j[1].trim();
      current = null;
      continue;
    }

    const m =
      line.match(PILIHAN_HURUF) || (nomor ? line.match(PILIHAN_NOMOR) : null);
    if (m) {
      // Untuk huruf: hanya terima urutan berikutnya (A, lalu B, ...) agar
      // kalimat pertanyaan yang kebetulan diawali "a " tidak dianggap pilihan.
      const expected = pilihan.length;
      const key = m[1].toUpperCase();
      const idx = /\d/.test(key) ? Number(key) - 1 : HURUF.indexOf(key);
      if (idx === expected && expected < HURUF.length) {
        current = { huruf: HURUF[idx], teks: (m[2] || "").trim() };
        pilihan.push(current);
        continue;
      }
    }

    if (current) {
      if (line) current.teks += (current.teks ? "\n" : "") + line;
    } else {
      pertanyaan.push(original);
    }
  }

  return {
    pertanyaan: pertanyaan.join("\n").trim(),
    pilihan: pilihan.map((p) => ({ ...p, teks: p.teks.trim() })),
    jawabanMentah,
  };
}

export function parseSoal(text, tipe = "PG") {
  if (tipe === "ES" || tipe === "LV") {
    return { pertanyaan: String(text || "").trim(), pilihan: [], jawaban: "" };
  }

  if (tipe === "TF") {
    const { pertanyaan, jawabanMentah } = pecahBaris(text);
    return {
      pertanyaan,
      pilihan: [],
      jawaban: nilaiTF(pecahToken(jawabanMentah)[0]) || "",
    };
  }

  if (tipe === "MTF") {
    const { pertanyaan, pilihan, jawabanMentah } = pecahBaris(text, {
      nomor: true,
    });
    const dariBaris = pecahToken(jawabanMentah).map(nilaiTF).filter(Boolean);
    const pernyataan = pilihan.map((p, i) => {
      const inline = p.teks.match(KUNCI_INLINE);
      const teks = inline ? p.teks.replace(KUNCI_INLINE, "").trim() : p.teks;
      const kunci = (inline && nilaiTF(inline[1] || inline[2])) || dariBaris[i];
      return { huruf: p.huruf, teks, jawaban: kunci || "false" };
    });
    return {
      pertanyaan,
      pilihan: pernyataan,
      jawaban: pernyataan.map((p) => p.jawaban).join(","),
    };
  }

  const { pertanyaan, pilihan, jawabanMentah } = pecahBaris(text);
  const huruf = pecahToken(jawabanMentah)
    .map((t) => t.replace(/[^A-Ea-e]/g, "").toUpperCase())
    .filter((t) => t.length === 1);

  if (tipe === "MP") {
    return {
      pertanyaan,
      pilihan,
      jawaban: [...new Set(huruf.map((h) => h.toLowerCase()))],
    };
  }

  // PG
  return { pertanyaan, pilihan, jawaban: huruf[0] || "" };
}

// ===== OCR =====
// Mode diatur lewat .env: REACT_APP_OCR_MODE=browser (bawaan) | server
//  - browser: tesseract.js di browser guru (worker + WASM + data bahasa dari CDN, di-cache browser).
//             Jika gagal (CDN diblokir, WASM tidak didukung, dll.) otomatis pakai server.
//  - server : POST /soal/ocr (backend).
// Catatan: "Page Unresponsive" dulu BUKAN karena OCR, melainkan loop render editor Quill saat
// hasil OCR diisikan (sudah diperbaiki di components/Editor.js: hanya perubahan dari user diteruskan).
const MODE_OCR = (process.env.REACT_APP_OCR_MODE || "browser").toLowerCase();
const MAKS_SISI = 1800; // px; gambar besar dikecilkan agar OCR cepat & hemat memori
const LEPAS_WORKER_MS = 3 * 60 * 1000; // worker dilepas setelah 3 menit tidak dipakai

async function ocrServer(file, lapor) {
  syncToken();
  const form = new FormData();
  form.append("file", file);
  lapor("mengunggah gambar", 0);
  const res = await axios.post("/soal/ocr", form, {
    timeout: 1000 * 90,
    onUploadProgress: (e) => e.total && lapor("recognizing text", Math.min(0.6, (e.loaded / e.total) * 0.6)),
  });
  lapor("recognizing text", 1);
  return res.data?.text || "";
}

// Kecilkan & jadikan abu-abu (grayscale) -> OCR lebih cepat, teks biasanya lebih terbaca
async function siapkanGambar(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const skala = Math.min(1, MAKS_SISI / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * skala), h = Math.round(bitmap.height * skala);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.filter = "grayscale(1)";
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close && bitmap.close();
    return await new Promise((ok) => canvas.toBlob((b) => ok(b || file), "image/png"));
  } catch (e) {
    return file; // browser lama: pakai gambar asli
  }
}

let workerPromise = null;
let laporAktif = null;
let timerLepas = null;
let persenTerakhir = -1;

function jadwalkanLepas() {
  clearTimeout(timerLepas);
  timerLepas = setTimeout(async () => {
    const p = workerPromise;
    workerPromise = null;
    try {
      (await p)?.terminate();
    } catch (e) {
      /* abaikan */
    }
  }, LEPAS_WORKER_MS);
}

async function ocrBrowser(file, lapor) {
  laporAktif = lapor;
  persenTerakhir = -1;
  clearTimeout(timerLepas);
  if (!workerPromise) {
    workerPromise = import("tesseract.js")
      .then(({ createWorker }) =>
        createWorker("eng", 1, {
          // progres dibatasi: hanya diteruskan saat persentase bulat berubah
          logger: (m) => {
            if (!laporAktif) return;
            const persen = Math.round((m.progress || 0) * 100);
            if (m.status === "recognizing text" && persen === persenTerakhir) return;
            persenTerakhir = persen;
            laporAktif(m.status, m.progress);
          },
        }),
      )
      .catch((err) => {
        workerPromise = null;
        throw err;
      });
  }
  try {
    const worker = await workerPromise;
    const gambar = await siapkanGambar(file);
    const { data } = await worker.recognize(gambar);
    return data.text || "";
  } finally {
    laporAktif = null;
    jadwalkanLepas();
  }
}

export async function ocrGambar(file, onProgress) {
  const lapor = (status, progress) => onProgress && onProgress({ status, progress });
  if (MODE_OCR === "server") return ocrServer(file, lapor);
  try {
    return await ocrBrowser(file, lapor);
  } catch (err) {
    console.warn("OCR di browser gagal, beralih ke server:", err?.message || err);
    lapor("memakai OCR server", 0);
    return ocrServer(file, lapor);
  }
}
