import React from "react";
import clsx from "clsx";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { MdBadge, MdLock, MdPerson } from "react-icons/md";
import LayoutSiswa from "../../../module/layoutSiswa";
import useList from "../../../hook/useList";

const inisial = (nama = "") =>
  String(nama)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase() || "?";

const TAB = [
  { to: "/siswa/profile/edit", judul: "Data Diri", ikon: MdPerson },
  { to: "/siswa/profile/security", judul: "Keamanan", ikon: MdLock },
];

export default function Profile() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { profile, roles } = useList();
  const siswa = profile?.siswa;
  const nama = siswa?.nama_siswa || roles?.name || "";

  React.useEffect(() => {
    if (pathname === "/siswa/profile" || pathname === "/siswa/profile/") navigate("/siswa/profile/edit", { replace: true });
  }, [pathname, navigate]);

  return (
    <LayoutSiswa title="Profil">
      <div className="w-full space-y-5">
        {/* Kepala profil */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#128043] to-[#18a558] p-6 text-white shadow-md">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white opacity-10" />
          <div className="relative flex flex-wrap items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-xl font-black text-[#128043] shadow">
              {inisial(nama)}
            </span>
            <div className="min-w-0">
              <h2 className="m-0 truncate text-2xl font-black capitalize text-white">{String(nama).toLowerCase() || "-"}</h2>
              <p className="m-0 text-sm text-green-50">{siswa?.user?.email || roles?.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white bg-opacity-20 px-2.5 py-0.5 text-xs font-semibold">
                  <MdBadge /> Santri
                </span>
                {siswa?.nis && (
                  <span className="rounded-full bg-white bg-opacity-20 px-2.5 py-0.5 text-xs font-semibold">NIS {siswa.nis}</span>
                )}
                {siswa?.nisn && (
                  <span className="rounded-full bg-white bg-opacity-20 px-2.5 py-0.5 text-xs font-semibold">NISN {siswa.nisn}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tab */}
        <nav className="flex gap-2">
          {TAB.map(({ to, judul, ikon: Ikon }) => (
            <button
              key={to}
              type="button"
              onClick={() => navigate(to)}
              className={clsx(
                "flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                pathname === to
                  ? "bg-[#18a558] text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
              )}
            >
              <Ikon size={18} /> {judul}
            </button>
          ))}
        </nav>

        <Outlet />
      </div>
    </LayoutSiswa>
  );
}
