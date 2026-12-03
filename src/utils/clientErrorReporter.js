// Pelapor error frontend ringan ke backend (POST /client-error).
// Dilengkapi dedupe 30 detik agar tidak pernah membebani server bila terjadi render loop.
import Cookies from "js-cookie";
import jwtDecode from "jwt-decode";
import { VERSION_TEXT } from "./appVersion";

const DEDUPE_MS = 30 * 1000;
const riwayatKirim = new Map();
let listenerTerpasang = false;

function ambilUser() {
  try {
    const token = Cookies.get("mysmk_token");
    if (!token) return undefined;
    const d = jwtDecode(token);
    return { id: d?.id, name: d?.name, role: d?.role };
  } catch (e) {
    return undefined;
  }
}

export function laporErrorClient({ source = "window", message, stack, componentStack } = {}) {
  try {
    const pesan = String(message || "Unknown frontend error").slice(0, 1000);
    const kunci = `${source}:${pesan}`;
    const sekarang = Date.now();
    const terakhir = riwayatKirim.get(kunci) || 0;
    if (sekarang - terakhir < DEDUPE_MS) return;
    riwayatKirim.set(kunci, sekarang);

    const base = String(process.env.REACT_APP_API_URL || "").replace(/\/+$/, "");
    if (!base) return;

    fetch(`${base}/client-error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        source,
        page: window.location?.pathname + (window.location?.search || ""),
        message: pesan,
        stack: stack ? String(stack).slice(0, 2000) : undefined,
        componentStack: componentStack ? String(componentStack).slice(0, 1500) : undefined,
        appVersion: VERSION_TEXT,
        user: ambilUser(),
      }),
    }).catch(() => {});
  } catch (e) {
    // Pelapor error tidak boleh ikut melempar error
  }
}

export function pasangGlobalErrorListener() {
  if (listenerTerpasang || typeof window === "undefined") return;
  listenerTerpasang = true;

  window.addEventListener("error", (event) => {
    const msg = event?.error?.message || event?.message;
    // Abaikan noise ResizeObserver bawaan browser
    if (!msg || String(msg).includes("ResizeObserver loop")) return;
    laporErrorClient({
      source: "window.error",
      message: msg,
      stack: event?.error?.stack || `${event?.filename || ""}:${event?.lineno || 0}`,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event?.reason;
    const msg = reason instanceof Error ? reason.message : String(reason || "");
    // Abaikan error jaringan axios biasa (sudah ditangani toast/retry)
    if (!msg || reason?.isAxiosError) return;
    laporErrorClient({
      source: "unhandledrejection",
      message: msg,
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  });
}
