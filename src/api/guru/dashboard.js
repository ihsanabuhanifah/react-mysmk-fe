import axios from "../axiosClient";
import { syncToken } from "../axiosClient";

export function getDashboardGuru() {
  syncToken();
  return axios.get("/guru/dashboard");
}

export function getDashboardKepsek(params) {
  syncToken();
  return axios.get("/guru/dashboard-kepsek", { params });
}
