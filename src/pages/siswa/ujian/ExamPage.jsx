import React, { useContext, useEffect, useState } from "react";
import {
  useProgressExam,
  useSubmitExam,
  useTakeExam,
  autosaveProgressExam,
} from "../../../api/siswa/exam";
import Pg from "./Pg";
import TF from "./TF";
import ES from "./ES";
import clsx from "clsx";
import {
  Button,
  Icon,
  Dimmer,
  Loader,
  Modal,
  Progress,
} from "semantic-ui-react";
import ModalKonfirmasi from "../../../components/ModalKonfrimasi";
import LV from "./LV";
import Timer from "./Timer";
import { SocketContext } from "../../../SocketProvider";
import useList from "../../../hook/useList";
import { formatWaktu } from "../../../utils/waktu";
import { usePreventCheating } from "../../../hook/usePreventCheating";
import { useExamProtection } from "../../../hook/useExamProtection";
import MultipleChoice from "./MP";
import MultiTrueFalseStudent from "./MTF";
import { IkonMySMK } from "../../../components/LogoMySMK";

const roomId = "SMKMQ-ROOM";

export default function ExamPage({ examActive, setExamActive }) {
  const { socket } = useContext(SocketContext);
  const { enterFullscreen } = useExamProtection();
  const { identitas, dataMapel } = useList();
  const [soal, setSoal] = useState([]);
  const [cutDown, setCutDown] = useState(3);
  const [open, setOpen] = useState(false);
  const [mouse, setMouse] = useState(false);
  const [modalAutoSubmit, setModalAutoSubmit] = useState(false);
  const [activeSoal, setActiveSoal] = useState(0);
  const [payload, setPayload] = useState({ id: examActive });
  const [answeredCount, setAnsweredCount] = useState(0);
  // autosave (lihat efek autosave di bawah)
  const AUTOSAVE_MS = 60 * 1000;
  const payloadRef = React.useRef({ id: examActive });
  const terakhirDisimpan = React.useRef(null);

  const progess = useProgressExam();
  const submit = useSubmitExam();
  const { data, mutate, isLoading: isFetching } = useTakeExam();

  useEffect(() => {
    enterFullscreen();
    mutate(examActive, {
      onError: () => {
        setExamActive(null);
      },
    });
  }, [examActive, mutate, setExamActive]);

  useEffect(() => {
    let interval;
    if (mouse && cutDown > 0) {
      interval = setInterval(() => {
        setCutDown((c) => {
          socket.emit("catatan", {
            message: `${identitas.name} (${localStorage.getItem("mapel")}) batas toleransi ${cutDown} detik ${formatWaktu(new Date().toISOString())}`,
            roomId: roomId,
            id: data?.data?.id,
            userId: identitas?.id,
          });
          return c - 1;
        });
      }, 1000);
    } else if (cutDown === 0 && data?.data?.tipe_ujian === "closed") {
      socket.emit("catatan", {
        message: `${identitas.name} (${localStorage.getItem("mapel")}) dikeluarkan dan menyimpan progress dari ujian pada ${formatWaktu(new Date().toISOString())}`,
        roomId: roomId,
        id: data?.data?.id,
        userId: identitas?.id,
      });
      // simpan progress dulu, baru reload (sebelumnya request bisa terputus oleh reload)
      progess.mutate(payload, {
        onSettled: () => window.location.reload(),
      });
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [mouse, cutDown, data]);

  useEffect(() => {
    if (!!data?.data?.soal) {
      const res = JSON.parse(data.data.soal);
      setSoal(res);

      socket.emit("catatan", {
        message: `${identitas.name} (${localStorage.getItem("mapel")}) mulai ujian ${formatWaktu(new Date().toISOString())}`,
        roomId: roomId,
        id: data?.data?.id,
        userId: identitas?.id,
      });

      let dataSoal;
      if (JSON.parse(data.data.jawaban).length === 0) {
        dataSoal = res.map((item) => ({
          id: item.id,
          tipe: item.tipe,
          jawaban: "",
          file: "",
        }));
      } else {
        dataSoal = JSON.parse(data.data.jawaban).map((item) => ({
          id: item.id,
          tipe: item.tipe,
          jawaban: item.jawaban,
          file: item.file,
        }));
      }

      // Calculate answered questions
      const answered = dataSoal.filter(
        (item) => item.jawaban !== "" && item.jawaban !== null,
      ).length;
      setAnsweredCount(answered);

      // patokan autosave: jawaban yang baru dimuat dari server = sudah tersimpan
      terakhirDisimpan.current = JSON.stringify(dataSoal);

      setPayload((state) => {
        return { ...state, data: dataSoal };
      });
    }
  }, [data, isFetching]);

  // Autosave hemat beban server (tanpa toast):
  // dicek tiap 60 detik, dan HANYA dikirim bila jawaban berubah sejak simpan terakhir.
  // Maksimal 1 request/menit per siswa; siswa yang tidak mengubah jawaban = 0 request.
  useEffect(() => {
    payloadRef.current = payload;
  }, [payload]);
  useEffect(() => {
    const interval = setInterval(() => {
      const p = payloadRef.current;
      if (!p?.id || !Array.isArray(p?.data) || p.data.length === 0) return;
      const isi = JSON.stringify(p.data);
      if (isi === terakhirDisimpan.current) return;
      autosaveProgressExam(p)
        .then(() => {
          terakhirDisimpan.current = isi;
        })
        .catch(() => {});
    }, AUTOSAVE_MS);
    return () => clearInterval(interval);
  }, []);

  const handleViolation = (type) => {
    alert(`Pelanggaran terdeteksi: ${type}`);
  };

  // usePreventCheating(handleViolation);

  const updateAnswerCount = (newPayload) => {
    const answered = newPayload?.data?.filter(
      (item) => item.jawaban !== "" && item.jawaban !== null,
    ).length;
    setAnsweredCount(answered);
  };

  useEffect(() => {
    updateAnswerCount(payload);
  }, [payload]);

  const isQuestionAnswered = (item) => {
    if (!payload?.data) return false;

    const answer = payload?.data?.filter((i) => i.id === item.id);

    return !!answer[0]?.jawaban;
  };

  if (isFetching || data?.data?.soal === undefined) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-gray-50">
        <IkonMySMK ukuran={56} />
        <Loader active inline="centered" size="large" />
        <p className="m-0 text-base font-semibold text-gray-700">Memuat soal ujian...</p>
        <p className="m-0 text-sm text-gray-500">Jangan tutup atau muat ulang halaman ini.</p>
      </div>
    );
  }

  return (
    <div
      onMouseLeave={() => {
        if (data?.data?.tipe_ujian === "closed") {
          setMouse(true);
        }
      }}
      onMouseEnter={() => {
        if (data?.data?.tipe_ujian === "closed") {
          setMouse(false);
        }
      }}
      className="fixed inset-0 z-[999] flex h-screen w-screen flex-col bg-gray-50 font-sans"
    >
      {/* Countdown Overlay */}
      {mouse && cutDown > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
          <div className="text-center">
            <div className="animate-pulse text-6xl font-bold text-red-500">
              {cutDown}
            </div>
            <div className="mt-4 text-2xl font-medium text-white">
              Jangan keluar dari halaman ujian!
            </div>
            <div className="mt-2 text-lg text-gray-300">
              Anda akan dikeluarkan secara otomatis
            </div>
          </div>
        </div>
      )}

      {modalAutoSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
          <div className="text-center">
            <div className="text-4xl font-bold text-white">
              Waktu Ujian Telah Habis
            </div>
            <div className="mt-4 text-xl text-gray-300">
              Jawaban Anda akan disimpan secara otomatis...
            </div>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="bg-gradient-to-r from-[#128043] to-[#18a558] text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <IkonMySMK ukuran={36} className="hidden shrink-0 sm:block" />
            <div className="min-w-0">
              <div className="truncate text-lg font-bold md:text-xl">{localStorage.getItem("mapel")}</div>
              {data?.data?.tipe_ujian === "closed" && (
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-semibold">
                  <Icon name="lock" className="!m-0" /> Mode Pengawasan Ketat
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white bg-opacity-20 px-3 py-1.5 text-right">
              <div className="text-xs font-medium text-green-50">Sisa Waktu</div>
              <Timer
                data={data}
                payload={payload}
                submit={submit}
                setModalAutoSubmit={setModalAutoSubmit}
                className="text-lg font-bold md:text-xl"
              />
            </div>
            <div className="rounded-xl bg-white bg-opacity-20 px-3 py-1.5 text-right">
              <div className="text-xs font-medium text-green-50">Terjawab</div>
              <div className="text-lg font-bold md:text-xl">
                {answeredCount}/{soal.length}
              </div>
            </div>
          </div>
        </div>
        {/* progres soal terjawab */}
        <div className="h-1.5 w-full bg-black bg-opacity-10">
          <div
            className="h-1.5 bg-[#f9a825] transition-all duration-300"
            style={{ width: `${soal.length ? Math.round((answeredCount / soal.length) * 100) : 0}%` }}
          />
        </div>
      </div>

      {/* Progress Bar */}
      {/* <div className="bg-green-600 px-4 py-1">
        <Progress
          value={answeredCount}
          total={soal.length}
          color="green"
          size="tiny"
          className="m-0"
        />
      </div> */}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* Question Navigation (HP: baris geser di atas; laptop: kolom kiri) */}
        <div className="flex w-full shrink-0 flex-col border-b bg-white p-3 shadow-sm md:w-64 md:border-b-0 md:border-r md:p-4">
          <div className="md:mb-4">
            <h3 className="mb-2 hidden text-base font-bold text-gray-800 md:block">
              Navigasi Soal
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
              {soal.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setActiveSoal(index)}
                  className={clsx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 text-base font-semibold transition-all md:h-11 md:w-11",
                    {
                      "border-[#18a558] bg-[#18a558] text-white shadow-sm":
                        index === activeSoal,
                      "border-[#a3dbb9] bg-[#e8f6ee] text-[#128043]":
                        isQuestionAnswered(item) && index !== activeSoal,
                      "border-gray-200 bg-white text-gray-600 hover:border-[#a3dbb9]":
                        !isQuestionAnswered(item) && index !== activeSoal,
                    },
                  )}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="mt-3 hidden flex-wrap gap-x-3 gap-y-1 text-xs text-gray-600 md:flex">
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-[#18a558]" /> Aktif</span>
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded border border-[#a3dbb9] bg-[#e8f6ee]" /> Dijawab</span>
              <span className="flex items-center gap-1"><span className="h-3 w-3 rounded border border-gray-300 bg-white" /> Belum</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 md:mt-auto md:grid-cols-1 md:space-y-0 md:pt-4">
            <Button
              fluid
              basic
              color="green"
              loading={progess.isLoading}
              disabled={progess.isLoading}
              onClick={() => {
                socket.emit("catatan", {
                  message: `${identitas.name} (${localStorage.getItem("mapel")}) menyimpan progress Ujian pada ${formatWaktu(new Date().toISOString())}`,
                  roomId: roomId,
                  id: data?.data?.id,
                  userId: identitas?.id,
                });
                progess.mutate(payload);
              }}
              className="!m-0 !flex items-center justify-center !rounded-xl !py-3 !text-sm md:!text-base"
            >
              <Icon name="save" className="!mr-2" />
              Simpan Sementara
            </Button>

            <Button
              fluid
              color="green"
              loading={submit.isLoading}
              disabled={submit.isLoading}
              onClick={() => setOpen(true)}
              className="!m-0 !flex items-center justify-center !rounded-xl !py-3 !text-sm md:!text-base"
            >
              <Icon name="send" className="!mr-2" />
              Selesai & Kirim
            </Button>
          </div>
        </div>

        {/* Question Content */}
        <div className="flex-1 overflow-auto p-3 md:p-6">
          <div className="mx-auto max-w-4xl rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:p-8">
            {soal.map((item, index) => {
              const soals = JSON.parse(item.soal);

              return (
                <div
                  key={index}
                  className={index === activeSoal ? "block" : "hidden"}
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm text-gray-500">
                    <span className="font-semibold text-[#128043]">Soal {index + 1} dari {soal.length}</span>
                    {isQuestionAnswered(item) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6ee] px-2.5 py-0.5 text-xs font-semibold text-[#128043]">
                        <Icon name="check" className="!m-0" /> Sudah dijawab
                      </span>
                    )}
                  </div>
                  <div className="mb-6 flex items-start">
                    <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#18a558] text-lg font-bold text-white md:mr-4">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">

 {index === activeSoal && item.tipe === "MP" && (
                        <MultipleChoice
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}
                       {index === activeSoal && item.tipe === "MTF" && (
                        <MultiTrueFalseStudent
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}

                      {index === activeSoal && item.tipe === "PG" && (
                        <Pg
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}

                      {index === activeSoal && item.tipe === "TF" && (
                        <TF
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}

                      {index === activeSoal && item.tipe === "ES" && (
                        <ES
                          tipe={data?.data?.tipe_ujian}
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}

                      {index === activeSoal && item.tipe === "LV" && (
                        <LV
                          tipe={data?.data?.tipe_ujian}
                          item={item}
                          soals={soals}
                          payload={payload}
                          setPayload={(newPayload) => {
                            setPayload(newPayload);
                            updateAnswerCount(newPayload);
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-8 flex justify-between gap-2 border-t pt-5">
                    <Button
                      basic
                      disabled={activeSoal === 0}
                      onClick={() => setActiveSoal(activeSoal - 1)}
                      className="!m-0 !rounded-xl !px-4 !py-3 !text-sm md:!px-6 md:!text-base"
                    >
                      <Icon name="arrow left" /> Sebelumnya
                    </Button>

                    <Button
                      disabled={activeSoal === soal.length - 1}
                      onClick={() => setActiveSoal(activeSoal + 1)}
                      className="!m-0 !rounded-xl !px-4 !py-3 !text-sm md:!px-6 md:!text-base"
                      color="green"
                    >
                      Selanjutnya <Icon name="arrow right" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ModalKonfirmasi
        open={open}
        setOpen={setOpen}
        loading={submit.isLoading}
        onConfirm={() => {
          submit.mutate(payload, {
            onSuccess: () => {
              socket.emit("catatan", {
                message: `${identitas.name} (${localStorage.getItem("mapel")}) Menyelesaikan Ujian pada ${formatWaktu(new Date().toISOString())}`,
                roomId: roomId,
                id: data?.data?.id,
                userId: identitas?.id,
              });
              window.location.reload();
            },
          });
        }}
        title={"Konfirmasi Pengumpulan Jawaban"}
        content={
          "Apakah Anda yakin ingin mengakhiri ujian dan mengumpulkan jawaban? Pastikan semua soal telah terjawab."
        }
      />
    </div>
  );
}
