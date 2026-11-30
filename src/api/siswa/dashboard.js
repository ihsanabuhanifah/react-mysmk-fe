import { useQuery } from "react-query";
import axios, { syncToken } from "../axiosClient";

/** Ringkasan dashboard siswa: ujian aktif, ringkasan nilai, perlu perhatian, nilai terbaru. */
export function useDashboardSiswa() {
  syncToken();
  return useQuery(["/santri/dashboard"], () => axios.get("/santri/dashboard").then((res) => res.data?.data), {
    refetchOnWindowFocus: false,
    staleTime: 60 * 1000,
  });
}
