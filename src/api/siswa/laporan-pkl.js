import { useMutation, useQuery, useQueryClient } from "react-query";
import axios from "../axiosClient";
import { syncToken } from "../axiosClient";
import useToast from "../../hook/useToast";
import usePage from "../../hook/usePage";
import { usePagination } from "../../hook/usePagination";
import dayjs from "dayjs";
import "dayjs/locale/id";

// html2pdf (±1 MB) baru diunduh saat siswa benar-benar membuat PDF, bukan saat membuka Jurnal
const muatHtml2pdf = () => import("html2pdf.js").then((m) => m.default);

const imageKop = "";
export function getLaporanPkl(params) {
  syncToken();
  return axios.get("/santri/laporan-harian-pkl/list", { params });
}
export function getTugasPkl(params) {
  syncToken();
  return axios.get("/santri/tugas-pkl/list", { params });
}
export function getLaporanPklDetail(id) {
  syncToken();
  return axios.get(`/santri/laporan-harian-pkl/detail/${id}`);
}
export function getTugasPklDetail(id) {
  syncToken();
  return axios.get(`/santri/tugas-pkl/detail/${id}`);
}
export function getLokasiPkl() {
  syncToken();
  return axios.get("/santri/tempat-pkl/lokasi");
}

export const useLaporanPklList = () => {
  let defParams = {
    page: 1,
    pageSize: 10,
    dariTanggal: null,
    sampaiTanggal: null,
    status_kehadiran: null,
  };
  const {
    params,
    setParams,
    handleFilter,
    handleClear,
    handlePageSize,
    handlePage,
    filterParams,
  } = usePagination(defParams);

  const { isLoading, data, isFetching } = useQuery(
    ["/santri/laporan-harian-pkl/list", filterParams],
    () => getLaporanPkl(filterParams),
    {
      keepPreviousData: true,
      select: (response) => response.data,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 60 * 5,
    },
  );
  return {
    setParams,
    handleFilter,
    handleClear,
    handlePageSize,
    handlePage,
    filterParams,
    data,
    isFetching,
    isLoading,
    params,
  };
};
// Laporan hari ini (tidak terpengaruh filter/halaman daftar). Kunci diawali KEY list
// supaya ikut dimuat ulang setelah laporan dibuat/diubah.
export const useLaporanHariIni = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return useQuery(
    ["/santri/laporan-harian-pkl/list", "hari-ini", today],
    () => getLaporanPkl({ page: 1, pageSize: 1, dariTanggal: today, sampaiTanggal: today }),
    { select: (r) => r.data?.data?.[0] || null, refetchOnWindowFocus: false, staleTime: 60 * 1000 },
  );
};

export const useTugasPklList = () => {
  let defParams = {
    page: 1,
    pageSize: 10,
    dariTanggal: null,
    sampaiTanggal: null,
  };

  const {
    params,
    setParams,
    handleFilter,
    handleClear,
    handlePageSize,
    handlePage,
    filterParams,
  } = usePagination(defParams);

  const { isLoading, data, isFetching } = useQuery(
    ["/santri/tugas-pkl/list", filterParams],
    () => getTugasPkl(filterParams),
    {
      keepPreviousData: true,
      select: (response) => response.data,
      staleTime: 60 * 1000 * 10,
    },
  );

  return {
    setParams,
    handleFilter,
    handleClear,
    handlePageSize,
    handlePage,
    filterParams,
    data,
    isFetching,
    isLoading,
    params,
  };
};

export const useTugasPklDetail = (id) => {
  const { data, isLoading, isFetching } = useQuery(
    ["/santri/tugas-pkl/detail/", id],
    () => getTugasPklDetail(id),
    {
      enabled: id !== undefined,
      select: (response) => response.data.data,
      keepPreviousData: true,
    },
  );
  return { data, isLoading, isFetching };
};
export function createLaporanPkl(payload) {
  syncToken();
  return axios.post("/santri/laporan-harian-pkl/create", payload);
}


export function updateLaporanPkl(id, payload) {
  syncToken();
  return axios.put(`/santri/laporan-harian-pkl/update/${id}`, payload);
}
export function createLaporanDiniyyah(payload) {
  syncToken();
  return axios.post("/santri/laporan-diniyyah/create", payload);
}

export function createTugasPkl(payload) {
  syncToken();
  return axios.post("/santri/jawaban-tugas-pkl/create", payload);
}
export const useCreateTugasPkl = () => {
  const { successToast, warningToast } = useToast();
  const queryClient = useQueryClient();

  const { mutate, isLoading } = useMutation(
    (payload) => createTugasPkl(payload),
    {
      onSuccess: (response) => {
        successToast(response);
        queryClient.invalidateQueries(["/santri/tugas-pkl/detail/"]);
      },
      onError: (err) => {
        warningToast(err);
      },
    },
  );
  return { mutate, isLoading };
};

export function getLaporanPklDiniyyahDetail(id) {
  syncToken();
  return axios.get(`/santri/laporan-diniyyah/detailPkl/${id}`);
}
export function updateLaporanDiniyyah(id, payload) {
  syncToken();
  return axios.put(`/santri/laporan-diniyyah/update/${id}`, payload);
}
export function getJawabanPklDetail(id) {
  syncToken();
  return axios.get(`santri/jawaban-tugas-pkl/detail/${id}`);
}
export const useJawabanPklDetail = (id) => {
  const { data, isLoading, isFetching } = useQuery(
    ["/santri/jawaban-tugas-pkl/detail/", id],
    () => getJawabanPklDetail(id),
    {
      enabled: id !== undefined,
      select: (response) => response.data.data,
    },
  );
  return { data, isLoading, isFetching };
};
export function updateJawabanTugasPkl(id, payload) {
  syncToken();
  return axios.put(`/santri/jawaban-tugas-pkl/update/${id}`, payload);
}
export const useUpdateJawabanTugasPkl = (id) => {
  const queryClient = useQueryClient();
  const { successToast, warningToast } = useToast();

  const { mutate, isLoading } = useMutation(
    (payload) => axios.put(`/santri/jawaban-tugas-pkl/update/${id}`, payload),
    {
      onSuccess: (response) => {
        successToast(response);
        queryClient.invalidateQueries("/santri/laporan-diniyyah/detail");
      },
      onError: (err) => {
        warningToast(err);
      },
    },
  );
  return { mutate, isLoading };
};
export const useDownloadPdf = () => {
  const { successToast, warningToast } = useToast();
  const defParams = {
    bulan: null,
    tahun: dayjs().year(), // sebelumnya terkunci 2024
  };

  const { filterParams, setParams, params } = usePagination(defParams);
  const { mutate, isLoading } = useMutation(
    () =>
      axios.get(`/santri/laporan-harian-pkl/downdload-pdf`, {
        params: params,
        responseType: "json",
      }),
    {
      onSuccess: (response) => {
        const data = response.data.data;

        // Generate HTML untuk PDF
        const generateHtml = (data) => {
          return `
            <div style="font-family: Arial, sans-serif; font-size: 14px; padding: 20px;">
              <div style="text-align: center;">
                <img src="${imageKop}" alt="Kop Surat" style="width: 100%; height: auto;" />
              </div>
              <h1 style="text-align: center; font-size: 24px;">Laporan PKL ${data[0]?.siswa?.nama_siswa || "Belum memiliki data"}</h1>
              <p style="text-align: center; font-size: 16px;">
                Data laporan Bulan ${dayjs(data[0]?.tanggal).format("MMMM") || "-"}
              </p>
        
              <h2 style="margin-top: 20px;">Data Laporan Harian PKL</h2>
              <table class="ui celled table" style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <thead>
                  <tr>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">No</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Judul Kegiatan</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Isi Laporan</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Tanggal</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    data.length > 0
                      ? data
                          .map(
                            (laporan, index) => `
                            <tr>
                              <td style="padding: 8px; text-align: center; border: 1px solid black;">${index + 1}</td>
                              <td style="padding: 8px; border: 1px solid black;">${laporan.judul_kegiatan || "Belum memiliki data"}</td>
                              <td style="padding: 8px; border: 1px solid black;">${laporan.isi_laporan || "Belum memiliki data"}</td>
                              <td style="padding: 8px; text-align: center; border: 1px solid black;">${laporan.tanggal || "-"}</td>
                              <td style="padding: 8px; text-align: center; border: 1px solid black;">${laporan.status || "-"}</td>
                            </tr>`,
                          )
                          .join("")
                      : `<tr><td colspan="5" style="text-align: center; padding: 8px;">Tidak ada data laporan PKL.</td></tr>`
                  }
                </tbody>
              </table>
        
              <h2 style="margin-top: 40px;">Data Laporan Diniyyah</h2>
              <table class="ui celled table" style="width: 100%; border-collapse: collapse; font-size: 14px;">
                <thead>
                  <tr>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">No</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Dari Surat</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sampai Surat</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Dari Ayat</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sampai Ayat</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Dzikir Pagi</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Dzikir Petang</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sholat Shubuh</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sholat Dzuhur</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sholat Ashar</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sholat Magrib</th>
                    <th style="padding: 10px; text-align: left; border: 1px solid black;">Sholat Isya</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    data.length > 0
                      ? data
                          .map((laporan, index) =>
                            laporan.laporan_diniyyah_harian &&
                            laporan.laporan_diniyyah_harian.length > 0
                              ? laporan.laporan_diniyyah_harian
                                  .map(
                                    (diniyyah, diniIndex) => `
                                    <tr>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${index + 1}</td>
                                      <td style="padding: 8px; border: 1px solid black;">${diniyyah.dari_surat || "-"}</td>
                                      <td style="padding: 8px; border: 1px solid black;">${diniyyah.sampai_surat || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.dari_ayat || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sampai_ayat || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.dzikir_pagi ? "Ya" : "Tidak"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.dzikir_petang ? "Ya" : "Tidak"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sholat_shubuh || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sholat_dzuhur || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sholat_ashar || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sholat_magrib || "-"}</td>
                                      <td style="padding: 8px; text-align: center; border: 1px solid black;">${diniyyah.sholat_isya || "-"}</td>
                                    </tr>`,
                                  )
                                  .join("")
                              : `<tr><td colspan="12" style="text-align: center; padding: 8px;">Tidak ada data diniyyah untuk hari ini.</td></tr>`,
                          )
                          .join("")
                      : `<tr><td colspan="12" style="text-align: center; padding: 8px;">Tidak ada data laporan diniyyah.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          `;
        };

        const content = generateHtml(data);

        const opt = {
          margin: 1,
          filename: `Laporan_PKL_${data[0]?.siswa?.nama_siswa || "No_Data"}_${dayjs().format("MMMM")}.pdf`,
          image: { type: "jpeg", quality: 0.2 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "in", format: "a4", orientation: "landscape" },
        };

        muatHtml2pdf()
          .then((html2pdf) => html2pdf().from(content).set(opt).save())
          .then(() => {
            successToast("PDF berhasil didownload!");
          })
          .catch((err) => {
            console.error("Error saat mendownload PDF:", err);
            warningToast("Gagal mendownload PDF.");
          });
      },
      onError: (err) => {
        console.error("Error saat mendownload PDF:", err);
        warningToast("Gagal mendownload PDF.");
      },
    },
  );

  return { mutate, isLoading, filterParams, setParams, params };
};

export const useDownloadPdfBulanan = () => {
  const { successToast, warningToast } = useToast();

  const { mutate, isLoading } = useMutation(
    () =>
      axios.get(`/santri/laporan-harian-pkl/downdload-data-bulanan`, {
        responseType: "json",
      }),
    {
      onSuccess: (response) => {

        // Generate HTML for PDF with inline CSS
        const generateHtml = (data) => {
          let data1 = data.data;
          return `
            <div style="font-family: Arial, sans-serif; font-size: 14px;">
              <h1 style="text-align: center; font-size: 24px;">Laporan PKL ${
                data1.nama_siswa
              }</h1>
              <p style="text-align: center; font-size: 16px;">Dari tanggal ${
                data1.tanggal_mulai
              } sampai dengan ${data1.tanggal_selesai}</p>
              <style>
                .table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 14px;
                }
                .table th, .table td {
                  padding: 10px;
                  border: 1px solid #ddd;
                  text-align: left;
                }
                .table thead {
                  background-color: #f2f2f2;
                }
                .table thead th {
                  font-weight: bold;
                }
              </style>
              <table class="table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Judul Laporan</th>
                    <th>Isi Laporan</th>
                    <th>Tanggal Dibuat</th>
                  </tr>
                </thead>
                <tbody>
                  ${data1.laporan
                    .map(
                      (laporan, index) => `
                      <tr>
                        <td>${index + 1}</td>
                        <td>${laporan.judul_kegiatan}</td>
                        <td>${laporan.isi_laporan}</td>
                        <td>${laporan.tanggal_dibuat}</td>
                      </tr>
                    `,
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `;
        };

        const content = generateHtml(response.data);

        const opt = {
          margin: 1,
          filename: `Laporan_PKL_${response.data.data.nama_siswa}-${response.data.data.tanggal_mulai}/${response.data.data.tanggal_selesai}.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
        };

        muatHtml2pdf()
          .then((html2pdf) => html2pdf().from(content).set(opt).save())
          .then(() => successToast("PDF berhasil didownload!"))
          .catch(() => warningToast("Gagal mendownload PDF."));
      },
      onError: (err) => {
        console.error("Error saat mendownload PDF:", err);
        warningToast("Gagal mendownload PDF.");
      },
    },
  );

  return { mutate, isLoading };
};
