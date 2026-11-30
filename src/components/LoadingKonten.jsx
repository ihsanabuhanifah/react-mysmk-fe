import React from "react";
import clsx from "clsx";
import { Loader } from "semantic-ui-react";

/** Loading seragam untuk isi halaman: spinner di tengah area konten + teks kecil. */
export default function LoadingKonten({ teks = "Memuat data...", className }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx("flex min-h-[50vh] w-full flex-col items-center justify-center gap-3", className)}
    >
      <Loader active inline="centered" size="large" />
      <p className="m-0 text-sm text-gray-500">{teks}</p>
    </div>
  );
}
