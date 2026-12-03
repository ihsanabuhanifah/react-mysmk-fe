import React, { useMemo, useState } from "react";
import { useQuery, useMutation } from "react-query";
import { Dropdown, Button, Icon, Label, Message, Table } from "semantic-ui-react";
import clsx from "clsx";
import LayoutPage from "../../../module/layoutPage";
import axios, { syncToken } from "../../../api/axiosClient";
import { getPemantauanUjian, useCreatePenilaian } from "../../../api/guru/ujian";
import useList from "../../../hook/useList";
import useToast from "../../../hook/useToast";
import { bolehKelolaUjian } from "../../../utils/roles";
import {
  Toolbar,
  ToolbarKiri,
  ToolbarKanan,
  KolomToolbar,
  CariToolbar,
  TombolToolbar,
  kelasInputToolbar,
} from "../../../components/ToolbarHalaman";

const MODE_OPTIONS = [
  { key: "semua", value: "semua", text: "Semua Sesi Tanggal Ini" },
  { key: "berjalan", value: "berjalan", text: "Sedang Berjalan Saja" },
];

const STATUS_SISWA_OPTIONS = [
  { key: "semua", value: "semua", text: "Semua Status Siswa" },
  { key: "open", value: "open", text: "Belum Mulai" },
  { key: "progress", value: "progress", text: "Sedang Mengerjakan" },
  { key: "terkunci", value: "terkunci", text: "Terkunci Refresh (0)" },
  { key: "finish", value: "finish", text: "Selesai" },
];

const LABEL_WAKTU = {
  berjalan: { teks: "Berjalan", kelas: "bg-emerald-100 text-emerald-800" },
  akan_datang: { teks: "Akan Datang", kelas: "bg-blue-100 text-blue-700" },
  lewat: { teks: "Selesai Jadwal", kelas: "bg-gray-100 text-gray-600" },
  terjadwal: { teks: "Terjadwal", kelas: "bg-gray-100 text-gray-600" },
};

function hariIniWib() {
  const wib = new Date(Date.now() + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 10);
}

function formatJamSingkat(val) {
  if (!val) return "-";
  const s = String(val);
  // jam_mulai/jam_progress/jam_submit biasanya format "HH:mm:ss" atau ISO
  if (/^\d{2}:\d{2}/.test(s)) return s.slice(0, 5);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function PemantauanUjian() {
  const { roles } = useList();
  const { successToast, warningToast } = useToast();

  const [tanggal, setTanggal] = useState(hariIniWib);
  const [kelasId, setKelasId] = useState("");
  const [mode, setMode] = useState("semua");
  const [statusSiswa, setStatusSiswa] = useState("semua");
  const [keyword, setKeyword] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [bukaSemua, setBukaSemua] = useState(false);

  const params = useMemo(
    () => ({
      tanggal,
      kelas_id: kelasId || undefined,
      mode,
    }),
    [tanggal, kelasId, mode]
  );

  const { data, isLoading, isFetching, isError, refetch } = useQuery(
    ["/guru/ujian/pemantauan", params],
    () => getPemantauanUjian(params),
    {
      refetchInterval: autoRefresh ? 20 * 1000 : false,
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

  const kelasOptions = useMemo(
    () => [
      { key: "all", value: "", text: "Semua Kelas" },
      ...kelasTersedia.map((k) => ({
        key: k.id,
        value: String(k.id),
        text: k.nama_kelas,
      })),
    ],
    [kelasTersedia]
  );

  // Filter sisi klien untuk status siswa & pencarian nama siswa / mapel / guru
  const ujianTersaring = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return ujianList
      .map((u) => {
        const cocokUjian =
          !q ||
          String(u.nama_mapel || "").toLowerCase().includes(q) ||
          String(u.nama_kelas || "").toLowerCase().includes(q) ||
          String(u.nama_guru || "").toLowerCase().includes(q) ||
          String(u.judul_ujian || "").toLowerCase().includes(q);

        const pesertaFilter = (u.peserta || []).filter((p) => {
          if (statusSiswa === "open" && p.status !== "open") return false;
          if (statusSiswa === "progress" && p.status !== "progress") return false;
          if (statusSiswa === "finish" && p.status !== "finish") return false;
          if (statusSiswa === "terkunci" && !p.terkunci_refresh) return false;
          if (q && !cocokUjian) {
            return String(p.nama_siswa || "").toLowerCase().includes(q);
          }
          return true;
        });

        // Jika filter status siswa aktif, sembunyikan ujian yg tidak punya peserta cocok
        if (statusSiswa !== "semua" && pesertaFilter.length === 0) return null;
        if (q && !cocokUjian && pesertaFilter.length === 0) return null;

        return { ...u, peserta_tampil: pesertaFilter };
      })
      .filter(Boolean);
  }, [ujianList, statusSiswa, keyword]);

  const toggleCard = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !isCardOpen(id, prev) }));
  };

  const isCardOpen = (id, map = expanded) => {
    if (map[id] !== undefined) return map[id];
    if (bukaSemua || statusSiswa !== "semua" || Boolean(kelasId) || Boolean(keyword.trim())) {
      return true;
    }
    const target = ujianTersaring.find((u) => u.id === id);
    return target?.status_waktu === "berjalan";
  };

  const handleToggleBukaSemua = () => {
    const next = !bukaSemua;
    setBukaSemua(next);
    const mapBaru = {};
    ujianTersaring.forEach((u) => {
      mapBaru[u.id] = next;
    });
    setExpanded(mapBaru);
  };

  return (
    <LayoutPage title="Pemantauan Ujian">
      {/* 4 Kartu Ringkasan */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs font-medium text-gray-500">Ujian ({data?.tanggal || tanggal})</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-800">{ringkasan.total_ujian ?? 0}</span>
            <span className="text-xs text-emerald-700 font-medium">
              {ringkasan.ujian_berjalan ?? 0} berjalan
            </span>
          </div>
          {(ringkasan.ujian_draft || 0) > 0 && (
            <div className="mt-1 text-xs font-medium text-amber-600">
              {ringkasan.ujian_draft} masih draft (belum publish)
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setStatusSiswa((s) => (s === "open" ? "semua" : "open"))}
          className={clsx(
            "rounded-xl border p-3.5 text-left shadow-sm transition",
            statusSiswa === "open"
              ? "border-amber-400 bg-amber-50 ring-2 ring-amber-200"
              : "border-amber-100 bg-amber-50/50 hover:bg-amber-50"
          )}
        >
          <div className="text-xs font-medium text-amber-700">Belum Mulai</div>
          <div className="mt-1 text-2xl font-bold text-amber-800">{ringkasan.belum_mulai ?? 0}</div>
          <div className="mt-1 text-[11px] text-amber-600">Klik untuk filter siswa</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusSiswa((s) => (s === "progress" ? "semua" : "progress"))}
          className={clsx(
            "rounded-xl border p-3.5 text-left shadow-sm transition",
            statusSiswa === "progress"
              ? "border-blue-400 bg-blue-50 ring-2 ring-blue-200"
              : "border-blue-100 bg-blue-50/50 hover:bg-blue-50"
          )}
        >
          <div className="text-xs font-medium text-blue-700">Sedang Mengerjakan</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-blue-800">{ringkasan.sedang_ujian ?? 0}</span>
            {(ringkasan.terkunci_refresh || 0) > 0 && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                {ringkasan.terkunci_refresh} terkunci
              </span>
            )}
          </div>
          <div className="mt-1 text-[11px] text-blue-600">Klik untuk filter siswa</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusSiswa((s) => (s === "finish" ? "semua" : "finish"))}
          className={clsx(
            "rounded-xl border p-3.5 text-left shadow-sm transition",
            statusSiswa === "finish"
              ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
              : "border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50"
          )}
        >
          <div className="text-xs font-medium text-emerald-700">Selesai</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-800">{ringkasan.selesai ?? 0}</span>
            <span className="text-xs text-gray-500">/ {ringkasan.total_peserta ?? 0} peserta</span>
          </div>
          <div className="mt-1 text-[11px] text-emerald-600">Klik untuk filter siswa</div>
        </button>
      </div>

      {/* Filter Cepat Per Kelas (Pill) */}
      {kelasTersedia.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-gray-500">Filter Kelas:</span>
          <button
            type="button"
            onClick={() => setKelasId("")}
            className={clsx(
              "rounded-full border px-3 py-1 text-xs font-medium transition",
              kelasId === ""
                ? "border-[#18a558] bg-[#18a558] text-white"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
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
                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                  aktif
                    ? "border-[#18a558] bg-[#18a558] text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                )}
              >
                {k.nama_kelas}
              </button>
            );
          })}
        </div>
      )}

      {/* Toolbar Filter Lengkap */}
      <Toolbar>
        <ToolbarKiri>
          <CariToolbar
            placeholder="Cari nama siswa, mapel, guru..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <KolomToolbar label="Tanggal">
            <input
              type="date"
              className={kelasInputToolbar}
              value={tanggal}
              onChange={(e) => {
                setTanggal(e.target.value);
                setKelasId("");
              }}
            />
          </KolomToolbar>
          <KolomToolbar>
            <Dropdown
              selection
              options={kelasOptions}
              value={kelasId}
              onChange={(e, { value }) => setKelasId(value)}
              placeholder="Pilih Kelas"
              className="!min-w-[200px]"
            />
          </KolomToolbar>
          <KolomToolbar>
            <Dropdown
              selection
              options={MODE_OPTIONS}
              value={mode}
              onChange={(e, { value }) => setMode(value)}
              className="!min-w-[180px]"
            />
          </KolomToolbar>
          <KolomToolbar>
            <Dropdown
              selection
              options={STATUS_SISWA_OPTIONS}
              value={statusSiswa}
              onChange={(e, { value }) => setStatusSiswa(value)}
              className="!min-w-[175px]"
            />
          </KolomToolbar>
        </ToolbarKiri>
        <ToolbarKanan>
          <TombolToolbar
            onClick={handleToggleBukaSemua}
            icon={<Icon name={bukaSemua ? "compress" : "expand"} />}
          >
            {bukaSemua ? "Tutup Semua" : "Buka Semua"}
          </TombolToolbar>
          <TombolToolbar
            onClick={() => setAutoRefresh((v) => !v)}
            icon={<Icon name={autoRefresh ? "pause" : "play"} />}
          >
            {autoRefresh ? "Auto 20d: ON" : "Auto: OFF"}
          </TombolToolbar>
          <TombolToolbar
            onClick={() => refetch()}
            disabled={isFetching}
            icon={<Icon name="refresh" loading={isFetching} />}
          >
            Segarkan
          </TombolToolbar>
        </ToolbarKanan>
      </Toolbar>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
        <div>
          Menampilkan <strong>{ujianTersaring.length}</strong> ujian
          {data?.waktu_server_wib ? ` · Waktu server: ${data.waktu_server_wib} WIB` : ""}
        </div>
        {(statusSiswa !== "semua" || kelasId || keyword) && (
          <button
            type="button"
            className="font-medium text-[#18a558] hover:underline"
            onClick={() => {
              setKelasId("");
              setStatusSiswa("semua");
              setKeyword("");
            }}
          >
            Reset semua filter
          </button>
        )}
      </div>

      {isError && (
        <Message warning>
          Gagal memuat data pemantauan ujian. Pastikan backend terbaru (endpoint <code>/guru/ujian/pemantauan</code>) sudah ter-deploy.
        </Message>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Memuat data pemantauan ujian...
        </div>
      ) : ujianTersaring.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Tidak ada ujian atau peserta yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="space-y-4">
          {ujianTersaring.map((u) => {
            const terbuka = isCardOpen(u.id);
            const lw = LABEL_WAKTU[u.status_waktu] || LABEL_WAKTU.terjadwal;
            const total = u.rekap?.total || 0;
            const pSelesai = total ? Math.round((u.rekap.selesai / total) * 100) : 0;
            const pSedang = total ? Math.round((u.rekap.sedang_ujian / total) * 100) : 0;
            const pBelum = total ? Math.max(0, 100 - pSelesai - pSedang) : 0;
            const bisaKelola = bolehKelolaUjian(roles, u.teacher_id);

            return (
              <div
                key={u.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Header Kartu Ujian */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleCard(u.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") toggleCard(u.id);
                  }}
                  className="flex cursor-pointer flex-col gap-3 p-4 hover:bg-gray-50/70 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                        {u.nama_kelas || "-"}
                      </span>
                      <span className={clsx("rounded-full px-2 py-0.5 text-xs font-semibold", lw.kelas)}>
                        {lw.teks}
                      </span>
                      {u.status === "draft" ? (
                        <Label size="mini" color="grey">Draft</Label>
                      ) : (
                        <Label size="mini" color="teal">Dibuka</Label>
                      )}
                      <span className="text-xs text-gray-500">
                        {u.jam_mulai_singkat || "-"} – {u.jam_selesai_singkat || "-"} WIB · {u.durasi} mnt · {u.jumlah_soal} soal
                      </span>
                    </div>
                    <h3 className="mt-1.5 mb-0.5 text-base font-semibold text-gray-800">
                      {u.nama_mapel || "-"} — <span className="font-normal text-gray-600">{u.judul_ujian}</span>
                    </h3>
                    <div className="text-xs text-gray-500">
                      Guru: <strong>{u.nama_guru || "-"}</strong> · ID Ujian #{u.id}
                    </div>
                  </div>

                  {/* Progress & Ringkasan Angka */}
                  <div className="flex flex-col gap-2 md:w-80 md:items-end">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                        Selesai: {u.rekap.selesai}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                        Ujian: {u.rekap.sedang_ujian}
                      </span>
                      <span
                        className={clsx(
                          "rounded px-2 py-0.5 font-semibold",
                          u.rekap.belum_mulai > 0
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-500"
                        )}
                      >
                        Belum: {u.rekap.belum_mulai}
                      </span>
                      {u.rekap.terkunci_refresh > 0 && (
                        <span className="rounded bg-red-100 px-2 py-0.5 font-semibold text-red-700">
                          Terkunci: {u.rekap.terkunci_refresh}
                        </span>
                      )}
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                      <div className="flex h-full w-full">
                        <div style={{ width: `${pSelesai}%` }} className="bg-emerald-500" />
                        <div style={{ width: `${pSedang}%` }} className="bg-blue-500" />
                        <div style={{ width: `${pBelum}%` }} className="bg-amber-400" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {u.status === "draft" && bisaKelola && (
                        <Button
                          size="mini"
                          color="teal"
                          loading={publishMutate.isLoading}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Publish ujian "${u.nama_mapel}" untuk kelas ${u.nama_kelas}?`)) {
                              publishMutate.mutate(u, { onSuccess: () => refetch() });
                            }
                          }}
                        >
                          <Icon name="external alternate" /> Publish
                        </Button>
                      )}
                      <span className="text-xs font-medium text-gray-500">
                        <Icon name={terbuka ? "chevron up" : "chevron down"} />
                        {terbuka ? "Sembunyikan peserta" : `Lihat ${u.peserta_tampil.length} peserta`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Daftar Peserta (Expanded) */}
                {terbuka && (
                  <div className="border-t border-gray-100 bg-gray-50/40 p-3">
                    {u.status === "draft" ? (
                      <div className="py-3 text-center text-xs text-gray-500">
                        Ujian masih berstatus <strong>Draft</strong> (belum di-publish ke siswa).
                      </div>
                    ) : u.peserta_tampil.length === 0 ? (
                      <div className="py-3 text-center text-xs text-gray-500">
                        Tidak ada peserta yang cocok dengan filter status/pencarian.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <Table celled compact="very" size="small" className="!m-0 bg-white">
                          <Table.Header>
                            <Table.Row>
                              <Table.HeaderCell width={1}>No</Table.HeaderCell>
                              <Table.HeaderCell width={4}>Nama Siswa</Table.HeaderCell>
                              <Table.HeaderCell width={2}>Status</Table.HeaderCell>
                              <Table.HeaderCell width={2}>Progres Jawaban</Table.HeaderCell>
                              <Table.HeaderCell width={2}>Sisa Refresh</Table.HeaderCell>
                              <Table.HeaderCell width={3}>Aktivitas Terakhir</Table.HeaderCell>
                              <Table.HeaderCell width={2} textAlign="center">Aksi Cepat</Table.HeaderCell>
                            </Table.Row>
                          </Table.Header>
                          <Table.Body>
                            {u.peserta_tampil.map((p, idx) => (
                              <Table.Row
                                key={p.nilai_id}
                                warning={p.status === "open"}
                                negative={p.terkunci_refresh}
                              >
                                <Table.Cell>{idx + 1}</Table.Cell>
                                <Table.Cell className="font-medium text-gray-800">
                                  {p.nama_siswa}
                                </Table.Cell>
                                <Table.Cell>
                                  {p.terkunci_refresh ? (
                                    <Label size="mini" color="red">Terkunci Refresh</Label>
                                  ) : p.status === "open" ? (
                                    <Label size="mini" color="orange">Belum Mulai</Label>
                                  ) : p.status === "progress" ? (
                                    <Label size="mini" color="blue">Mengerjakan</Label>
                                  ) : (
                                    <Label size="mini" color="green">Selesai</Label>
                                  )}
                                </Table.Cell>
                                <Table.Cell className="text-xs">
                                  {p.status === "open"
                                    ? "-"
                                    : `${p.terjawab} / ${u.jumlah_soal} soal`}
                                </Table.Cell>
                                <Table.Cell className="text-xs">
                                  {p.refresh_count === null ? "-" : (
                                    <span className={p.terkunci_refresh ? "font-bold text-red-600" : ""}>
                                      {p.refresh_count}
                                    </span>
                                  )}
                                </Table.Cell>
                                <Table.Cell className="text-xs text-gray-600">
                                  {p.status === "finish"
                                    ? `Submit: ${formatJamSingkat(p.jam_submit)}`
                                    : p.status === "progress"
                                    ? `Mulai: ${formatJamSingkat(p.jam_mulai)} · Update: ${formatJamSingkat(p.jam_progress)}`
                                    : "Belum masuk ujian"}
                                </Table.Cell>
                                <Table.Cell textAlign="center">
                                  {p.status === "progress" && bisaKelola ? (
                                    <Button
                                      size="mini"
                                      color={p.terkunci_refresh ? "red" : "blue"}
                                      basic={!p.terkunci_refresh}
                                      loading={resetRefreshMutate.isLoading}
                                      onClick={() => {
                                        if (window.confirm(`Reset jatah refresh untuk ${p.nama_siswa}?`)) {
                                          resetRefreshMutate.mutate(p.nilai_id);
                                        }
                                      }}
                                    >
                                      <Icon name="redo" /> Reset Refresh
                                    </Button>
                                  ) : (
                                    <span className="text-xs text-gray-400">-</span>
                                  )}
                                </Table.Cell>
                              </Table.Row>
                            ))}
                          </Table.Body>
                        </Table>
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
