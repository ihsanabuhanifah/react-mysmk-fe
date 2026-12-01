import { useAnalisisUjian } from "../../../api/guru/ujian";
import Pg from "./PG";
import TF from "./TF";
import ES from "./ES";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { useRef, useState } from "react";
import { LoadingPage } from "../../../components";
import ModalUpdateUjian from "../bank-soal/ModalUpdate";
import { FiEdit } from "react-icons/fi";
import MultipleChoiceView from "./MP";
import MultiTrueFalseView from "./MTF";
import { TombolToolbar } from "../../../components/ToolbarHalaman";

const NAMA_TIPE = {
  PG: "Pilihan Ganda",
  MP: "Pilihan Ganda Kompleks",
  TF: "Benar / Salah",
  MTF: "Benar / Salah Majemuk",
  ES: "Essay",
  LV: "Live Coding",
};

const persen = (n, total) => (total > 0 ? Math.round((n / total) * 100) : 0);

// Ringkasan jawaban: satu batang bertumpuk (benar | salah | kosong) + tiga angka di bawahnya.
function RingkasanJawaban({ analisis }) {
  const benar = Number(analisis?.benar) || 0;
  const salah = Number(analisis?.salah) || 0;
  const kosong = Number(analisis?.tidakMenjawab) || 0;
  const total = benar + salah + kosong;
  const bagian = [
    { label: "Benar", n: benar, warna: "bg-[#18a558]", teks: "text-[#128043]" },
    { label: "Salah", n: salah, warna: "bg-red-500", teks: "text-red-700" },
    { label: "Kosong", n: kosong, warna: "bg-gray-300", teks: "text-gray-600" },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Analisis Jawaban</p>
      {total === 0 ? (
        <p className="m-0 text-sm text-gray-500">Belum ada siswa yang mengerjakan.</p>
      ) : (
        <>
          <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-gray-100" role="img"
            aria-label={`Benar ${benar}, salah ${salah}, tidak menjawab ${kosong}`}>
            {bagian.filter((b) => b.n > 0).map((b) => (
              <div key={b.label} className={`${b.warna} h-full`} style={{ width: `${(b.n / total) * 100}%` }} title={`${b.label}: ${b.n}`} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {bagian.map((b) => (
              <div key={b.label} className="rounded-lg bg-gray-50 px-2 py-2 text-center">
                <p className={`m-0 text-lg font-bold leading-tight ${b.teks}`}>{b.n}</p>
                <p className="m-0 flex items-center justify-center gap-1 text-[11px] leading-tight text-gray-600">
                  <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${b.warna}`} />
                  {b.label}
                </p>
                <p className="m-0 text-[11px] text-gray-400">{persen(b.n, total)}%</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Sebaran pilihan (khusus PG): satu baris per huruf, kunci jawaban ditandai hijau.
function SebaranPilihan({ analisis, kunci }) {
  const pilihan = analisis?.pilihan || {};
  const huruf = ["a", "b", "c", "d", "e"].filter((h) => pilihan[h] !== undefined);
  if (!huruf.length) return null;
  const total = (Number(analisis?.benar) || 0) + (Number(analisis?.salah) || 0) + (Number(analisis?.tidakMenjawab) || 0);
  const maks = Math.max(1, ...huruf.map((h) => Number(pilihan[h]?.count) || 0));

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="m-0 mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Sebaran Pilihan</p>
      <div className="space-y-2">
        {huruf.map((h) => {
          const n = Number(pilihan[h]?.count) || 0;
          const benar = String(kunci || "").toLowerCase() === h;
          return (
            <div key={h} className="flex items-center gap-2">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                benar ? "bg-[#18a558] text-white" : "border border-gray-300 text-gray-600"}`}>
                {h.toUpperCase()}
              </span>
              <div className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div className={`h-full rounded-full ${benar ? "bg-[#18a558]" : "bg-gray-400"}`}
                  style={{ width: `${(n / maks) * 100}%` }} />
              </div>
              <span className="w-16 shrink-0 text-right text-xs text-gray-700">
                <b>{n}</b> <span className="text-gray-400">({persen(n, total)}%)</span>
              </span>
            </div>
          );
        })}
      </div>
      {kunci && (
        <p className="m-0 mt-3 text-[11px] text-gray-500">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#18a558]" />
          Kunci jawaban: <b className="text-[#128043]">{String(kunci).toUpperCase()}</b>
        </p>
      )}
    </div>
  );
}

function TampilanSoal({ item, nomor }) {
  const props = {
    nomor,
    soals: JSON.parse(item.soal),
    jawaban: [{ id: item.id, tipe: item.tipe, jawaban: item.jawaban }],
    item,
  };
  if (item.tipe === "PG") return <Pg {...props} />;
  if (item.tipe === "TF") return <TF {...props} />;
  if (item.tipe === "MP") return <MultipleChoiceView {...props} />;
  if (item.tipe === "MTF") return <MultiTrueFalseView {...props} />;
  return <ES {...props} />;
}

export default function AnalisisPage({ view }) {
  const { isLoading, data } = useAnalisisUjian(view.id);
  const ref = useRef();
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(undefined);
  const [mengunduh, setMengunduh] = useState(false);

  if (isLoading) {
    return <LoadingPage />;
  }
  return (
    <>
      <ModalUpdateUjian open={open} setOpen={setOpen} id={id} />
      <div className="mb-4 flex justify-end">
          <TombolToolbar
            varian="sekunder"
            ikon="file pdf outline"
            loading={mengunduh}
            disabled={mengunduh}
            onClick={async () => {
              setMengunduh(true);
              await handleDownloadPdf(ref);
              setMengunduh(false);
            }}
          >
            Download PDF
          </TombolToolbar>
      </div>
      <section ref={ref} className="space-y-4">
        {data?.soal?.map((item, index) => {
          const analisis = data?.analisis?.[index];
          const tanpaGrafik = item.tipe === "ES" || item.tipe === "LV";
          return (
            <article key={item.id || index} className="analisis-soal overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <header className="flex items-center justify-between gap-2 border-b border-gray-100 bg-[#f6fbf8] px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-[#18a558] px-1.5 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="truncate text-xs font-medium text-gray-600">{NAMA_TIPE[item.tipe] || item.tipe}</span>
                </div>
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#a3dbb9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#128043] hover:bg-[#e8f6ee]"
                  onClick={() => {
                    setId(item.id);
                    setOpen(true);
                  }}
                >
                  <FiEdit /> Perbaharui
                </button>
              </header>

              <div className={`grid grid-cols-1 gap-4 p-4 ${tanpaGrafik ? "" : "lg:grid-cols-5"}`}>
                <div className={`min-w-0 ${tanpaGrafik ? "" : "lg:col-span-3"}`}>
                  <TampilanSoal item={item} nomor={index + 1} />
                </div>
                {!tanpaGrafik && (
                  <div className="space-y-3 lg:col-span-2">
                    <RingkasanJawaban analisis={analisis} />
                    {item.tipe === "PG" && <SebaranPilihan analisis={analisis} kunci={item.jawaban} />}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}

const handleDownloadPdf = async (printRef) => {
  try {
    const element = printRef.current;
    const canvas = await html2canvas(element, {
      scale: Math.min(2, window.devicePixelRatio || 1),
      logging: false,
      width: element.scrollWidth,
      height: element.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.8); // 80% quality
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: [canvas.width, canvas.height],
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    let heightLeft = canvas.height;
    let position = 0;

    while (heightLeft > 0) {
      pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdfHeight;
      position -= pdfHeight;
      if (heightLeft > 0) pdf.addPage();
    }

    const fileName = `Analisis-Jawaban-${new Date().toISOString().split("T")[0]}.pdf`;
    pdf.save(fileName);
  } catch (error) {
    console.error("Error generating PDF:", error);
  }
};
