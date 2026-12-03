import React, { useMemo, useState } from "react";
import { useQuery, useMutation } from "react-query";
import { Button, Icon, Message } from "semantic-ui-react";
import clsx from "clsx";
import LayoutPage from "../../../module/layoutPage";
import axios, { syncToken } from "../../../api/axiosClient";
import { getPemantauanUjian, useCreatePenilaian } from "../../../api/guru/ujian";
import useList from "../../../hook/useList";
import useToast from "../../../hook/useToast";
import { bolehKelolaUjian } from "../../../utils/roles";

export default function PemantauanUjian() {
  const { roles } = useList();
  const { successToast, warningToast } = useToast();

  const [kelasId, setKelasId] = useState("");
  const [statusSiswa, setStatusSiswa] = useState("semua");
  const [keyword, setKeyword] = useState("");
  const [collapsed, setCollapsed] = useState({});

  const params = useMemo(
    () => ({
      mode: "berjalan",
      kelas_id: kelasId || undefined,
    }),
    [kelasId]
  );

  const { data, isLoading, isFetching, isError, refetch } = useQuery(
    ["/guru/ujian/pemantauan", params],
    () => getPemantauanUjian(params),
    {
      refetchInterval: 20 * 1000,
      refetchOnWindowFocus: true,
      keepPreviousData: true,
      select: (res) => res.data,
    }
  );

  const publishMutate = useCreatePenilaian();

  const resetRefreshMutate = useMutation(
    (nilaiId) => {
      syncToken();
      return axios.put("/guru/nilai/refresh/teacher", { payload: [nilaiId] });
    },
    {
      onSuccess: (res) => {
        successToast(res);
        refetch();
      },
      onError: (err) => warningToast(err),
    }
  );

  const kelasTersedia = useMemo(() => data?.kelas_tersedia || [], [data]);
  const ujianList = useMemo(() => data?.ujian || [], [data]);
  const ringkasan = data?.ringkasan || {};

  const ujianTersaring = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return ujianList
      .map((u) => {
        const cocokUjian =
          !q ||
          String(u.nama_mapel || "").toLowerCase().includes(q) ||
          String(u.nama_kelas || "").toLowerCase().includes(q) ||
          String(u.nama_guru || "").toLowerCase().includes(q);

        const pesertaTampil = (u.peserta || []).filter((p) => {
          if (statusSiswa === "open" && p.status !== "open") return false;
          if (statusSiswa === "progress" && p.status !== "progress") return false;
          if (statusSiswa === "finish" && p.status !== "finish") return false;
          if (statusSiswa === "terkunci" && !p.terkunci_refresh) return false;
          if (q && !cocokUjian) {
            return String(p.nama_siswa || "").toLowerCase().includes(q);
          }
          return true;
        });

        if (statusSiswa !== "semua" && pesertaTampil.length === 0) return null;
        if (q && !cocokUjian && pesertaTampil.length === 0) return null;

        return { ...u, peserta_tampil: pesertaTampil };
      })
      .filter(Boolean);
  }, [ujianList, statusSiswa, keyword]);

  const toggleCard = (id) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabStatus = [
    { key: "semua", label: "Semua", jumlah: ringkasan.total_peserta ?? 0, warna: "gray" },
    { key: "open", label: "Belum Mulai", jumlah: ringkasan.belum_mulai ?? 0, warna: "amber" },
    { key: "progress", label: "Mengerjakan", jumlah: ringkasan.sedang_ujian ?? 0, warna: "blue" },
    { key: "finish", label: "Selesai", jumlah: ringkasan.selesai ?? 0, warna: "emerald" },
  ];
  if ((ringkasan.terkunci_refresh || 0) > 0) {
    tabStatus.push({
      key: "terkunci",
      label: "Terkunci",
      jumlah: ringkasan.terkunci_refresh,
      warna: "red",
    });
  }

  return (
    <LayoutPage title="Pemantauan Ujian">
      {/* Baris Filter Kelas + Status Live */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setKelasId("")}
              className={clsx(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                kelasId === ""
                  ? "bg-[#18a558] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              Semua Kelas
            </button>
            {kelasTersedia.map((k) => {
              const aktif = String(kelasId) === String(k.id);
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKelasId(aktif ? "" : String(k.id))}
                  className={clsx(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                    aktif
                      ? "bg-[#18a558] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  {k.nama_kelas}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live {data?.waktu_server_wib ? data.waktu_server_wib.slice(11, 16) : ""} WIB
            </span>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <Icon name="refresh" loading={isFetching} className="!m-0" />
              Segarkan
            </button>
          </div>
        </div>

        {/* Baris Filter Status Siswa + Cari Nama */}
        <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabStatus.map((t) => {
              const aktif = statusSiswa === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setStatusSiswa(aktif && t.key !== "semua" ? "semua" : t.key)}
                  className={clsx(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
                    aktif
                      ? t.warna === "amber"
                        ? "border-amber-500 bg-amber-500 text-white"
                        : t.warna === "blue"
                        ? "border-blue-600 bg-blue-600 text-white"
                        : t.warna === "emerald"
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : t.warna === "red"
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-gray-800 bg-gray-800 text-white"
                      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={clsx(
                      "rounded-full px-1.5 py-0.2 text-[11px] font-bold",
                      aktif ? "bg-white/20 text-white" : "bg-gray-100 text-gray-700"
                    )}
                  >
                    {t.jumlah}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari siswa atau mapel..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-[#18a558] focus:bg-white"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {isError && (
        <Message warning>
          Gagal memuat pemantauan ujian. Pastikan backend terbaru sudah berjalan.
        </Message>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
          Memuat ujian yang sedang berlangsung...
        </div>
      ) : ujianTersaring.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <div className="text-sm font-medium text-gray-700">
            Tidak ada ujian yang sedang berlangsung saat ini.
          </div>
          <div className="mt-1 text-xs text-gray-400">
            Halaman akan otomatis diperbarui setiap 20 detik begitu ada sesi ujian yang aktif.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {ujianTersaring.map((u) => {
            const terbuka = !collapsed[u.id];
            const total = u.rekap?.total || 0;
            const pSelesai = total ? Math.round((u.rekap.selesai / total) * 100) : 0;
            const pSedang = total ? Math.round((u.rekap.sedang_ujian / total) * 100) : 0;
            const pBelum = total ? Math.max(0, 100 - pSelesai - pSedang) : 0;
            const bisaKelola = bolehKelolaUjian(roles, u.teacher_id);

            return (
              <div
                key={u.id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Header Kartu Ringkas */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleCard(u.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") toggleCard(u.id);
                  }}
                  className="cursor-pointer p-4 hover:bg-gray-50/60"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-wide text-[#18a558]">
                        {u.nama_kelas || "-"}
                      </div>
                      <h3 className="mt-0.5 mb-0 truncate text-base font-bold text-gray-800">
                        {u.nama_mapel || "-"}
                      </h3>
                      <div className="mt-0.5 text-xs text-gray-500">
                        {u.nama_guru || "-"} · {u.jam_mulai_singkat || "-"}–{u.jam_selesai_singkat || "-"} WIB
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {u.status === "draft" && bisaKelola && (
                        <Button
                          size="mini"
                          color="teal"
                          loading={publishMutate.isLoading}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Publish ujian "${u.nama_mapel}" untuk ${u.nama_kelas}?`)) {
                              publishMutate.mutate(u, { onSuccess: () => refetch() });
                            }
                          }}
                        >
                          Publish
                        </Button>
                      )}
                      <Icon
                        name={terbuka ? "chevron up" : "chevron down"}
                        className="!m-0 text-gray-400"
                      />
                    </div>
                  </div>

                  {/* Progress Bar + Angka Ringkas */}
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-700">
                          Selesai <strong>{u.rekap.selesai}</strong>
                        </span>
                        <span className="text-blue-700">
                          Ujian <strong>{u.rekap.sedang_ujian}</strong>
                        </span>
                        <span className={u.rekap.belum_mulai > 0 ? "text-amber-700" : "text-gray-400"}>
                          Belum <strong>{u.rekap.belum_mulai}</strong>
                        </span>
                      </div>
                      <span className="text-gray-400">{total} siswa</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div className="flex h-full w-full">
                        <div style={{ width: `${pSelesai}%` }} className="bg-emerald-500" />
                        <div style={{ width: `${pSedang}%` }} className="bg-blue-500" />
                        <div style={{ width: `${pBelum}%` }} className="bg-amber-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Daftar Siswa Rapi */}
                {terbuka && (
                  <div className="border-t border-gray-100">
                    {u.status === "draft" ? (
                      <div className="px-4 py-4 text-center text-xs text-amber-700 bg-amber-50/40">
                        Ujian masih <strong>Draft</strong> — belum dibuka untuk siswa.
                      </div>
                    ) : u.peserta_tampil.length === 0 ? (
                      <div className="px-4 py-4 text-center text-xs text-gray-400">
                        Tidak ada siswa untuk filter ini.
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {u.peserta_tampil.map((p) => (
                          <div
                            key={p.nilai_id}
                            className={clsx(
                              "flex items-center justify-between gap-2 px-4 py-2 text-xs",
                              p.terkunci_refresh
                                ? "bg-red-50/60"
                                : p.status === "open"
                                ? "bg-amber-50/30"
                                : "bg-white"
                            )}
                          >
                            <div className="min-w-0 flex-1 truncate font-medium text-gray-800">
                              {p.nama_siswa}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {p.status !== "open" && (
                                <span className="text-[11px] text-gray-500">
                                  {p.terjawab}/{u.jumlah_soal}
                                </span>
                              )}

                              {p.terkunci_refresh ? (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                                  Terkunci
                                </span>
                              ) : p.status === "open" ? (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                  Belum Mulai
                                </span>
                              ) : p.status === "progress" ? (
                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                  Mengerjakan
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  Selesai
                                </span>
                              )}

                              {p.terkunci_refresh && bisaKelola && (
                                <button
                                  type="button"
                                  disabled={resetRefreshMutate.isLoading}
                                  onClick={() => {
                                    if (window.confirm(`Reset refresh untuk ${p.nama_siswa}?`)) {
                                      resetRefreshMutate.mutate(p.nilai_id);
                                    }
                                  }}
                                  className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-red-700"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </LayoutPage>
  );
}
