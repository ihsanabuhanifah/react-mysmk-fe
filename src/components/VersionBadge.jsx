import React from "react";
import { APP_VERSION, BUILD_LABEL } from "../utils/appVersion";
import RiwayatVersi from "./RiwayatVersi";

// Label versi di bar atas, mis. "v1.0.1". Kode commit hanya di tooltip, dan hanya
// untuk build hasil deploy (build lokal/dev tidak menampilkan apa pun selain versi).
const ADA_COMMIT = !["lokal", "dev"].includes(BUILD_LABEL);
// riwayat=false: hanya label versi (tanpa klik ke riwayat perubahan), dipakai di layout siswa
export default function VersionBadge({ riwayat = true }) {
  const [open, setOpen] = React.useState(false);
  if (!riwayat) {
    return (
      <span
        title={ADA_COMMIT ? `Versi ${APP_VERSION} (build ${BUILD_LABEL})` : `Versi ${APP_VERSION}`}
        className="select-none rounded-full border border-gray-300 bg-gray-50 px-3 py-1 text-sm font-semibold text-gray-600"
      >
        v{APP_VERSION}
      </span>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={
          (ADA_COMMIT ? `Versi ${APP_VERSION} (build ${BUILD_LABEL})` : `Versi ${APP_VERSION}`) +
          " — klik untuk melihat riwayat versi"
        }
        className="select-none rounded-full border border-gray-300 bg-gray-50 px-3 py-1 text-sm font-semibold text-gray-600 hover:border-[#18a558] hover:bg-[#e8f6ee] hover:text-[#128043]"
      >
        v{APP_VERSION}
      </button>
      {open && <RiwayatVersi open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
