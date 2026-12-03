import axios, { syncToken } from "../axiosClient";

// params: { jenis: "error" | "app", tanggal: "YYYY-MM-DD", limit: 100 }
export function listAppLog(params) {
  syncToken();
  return axios.get("/admin/app-logs", { params });
}
