import React, { useContext, useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import { MdMenu, MdClose } from "react-icons/md";
import { IoIosNotifications } from "react-icons/io";

import Notifikasi from "../module/notifikasi";
import LogoMySMK from "../components/LogoMySMK";
import SidebarSiswa from "./Sidebar/sidebarSiswa";
import useNotif from "../hook/useNotif";
import useList from "../hook/useList";
import { syncToken } from "../api/axiosClient";
import { SocketContext } from "../SocketProvider";
import useForceFullscreen from "../hook/useFullScreebDetector";
import MessagePopup from "../pages/siswa/MessagePopUp";
import UserMenu from "../components/UserMenu";
import VersionBadge from "../components/VersionBadge";

const roomId = "SMKMQ-ROOM";

// Tata letak siswa — mirip layout guru, tetapi sidebar desktop selalu terbuka;
// bar kanan atas (versi, pengguna, lonceng) dan panel notifikasi geser dari kanan.
export default function Siswa() {
  React.useEffect(() => {
    document.title = "MySMK";
  });
  syncToken();
  const { identitas: data } = useList();

  const containerRef = useRef(null);
  const [sidebar, setSidebar] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { jumlah } = useNotif();

  const { socket, joinRoom } = useContext(SocketContext);

  const handleJoinRoom = async () => {
    try {
      await joinRoom(roomId, {
        email: data?.email,
        name: data?.name,
        id: data?.id,
        role: "Siswa",
      });
    } catch (error) {
      console.error("Failed to join room:", error);
    }
  };

  useEffect(() => {
    if (!socket || !data) return;
    handleJoinRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, data]);

  useForceFullscreen(containerRef);

  return (
    <div ref={containerRef} className="tema-siswa h-screen overflow-hidden bg-white text-gray-700 antialiased">
      <MessagePopup socket={socket} userId={data?.id} />

      {/* Header mobile */}
      <header className="w-fullx grid h-[8%] grid-cols-10 items-center gap-x-5 border lg:h-1/12 xl:hidden xl:h-1/12">
        <div className="relative col-span-4 flex h-full w-full items-center pl-5 lg:pl-2 xl:col-span-2 xl:pl-5 2xl:pl-10">
          <LogoMySMK ukuran={32} ringkas />
        </div>

        <div className="relative col-span-6 flex h-full w-full items-center justify-end space-x-5 xl:col-span-2">
          <button onClick={() => setNotifOpen((o) => !o)} className="relative">
            <IoIosNotifications className="h-8 w-8" />
            {jumlah > 0 && (
              <div
                style={{ fontSize: "8px" }}
                className="absolute right-0 top-0 z-10 h-4 w-4 rounded-full bg-red-400 pt-1 text-white"
              >
                {jumlah}
              </div>
            )}
          </button>
          <span className="hidden sm:inline-flex"><VersionBadge riwayat={false} /></span>
          <UserMenu compact tema="hijau" />
          <div className="block h-10 w-10 xl:hidden xl:h-12 xl:w-12">
            <button className="mb-5" onClick={() => setSidebar(!sidebar)}>
              <MdMenu className="h-10 w-10" />
            </button>
          </div>
        </div>
      </header>

      <main className="lg:h-11/12 xl:h-11/12 flex h-[92%] xl:h-full">
        {/* Sidebar: mobile = laci; desktop = selalu terbuka */}
        <div
          className={`fixed inset-y-0 left-0 z-40 w-full transform transition-transform duration-300 sm:w-72 ${
            sidebar ? "translate-x-0" : "-translate-x-full"
          } xl:relative xl:z-30 xl:w-64 xl:flex-shrink-0 xl:translate-x-0`}
        >
          <div className="h-full w-full border-r bg-white">
            <SidebarSiswa setSidebar={setSidebar} />
          </div>
        </div>

        <div className="content relative h-full min-w-0 flex-1 overflow-auto xl:overflow-hidden">
          <div className="absolute right-20 top-2 z-30 hidden items-center gap-3 xl:flex">
            <VersionBadge riwayat={false} />
            <UserMenu tema="hijau" />
          </div>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            title="Notifikasi"
            className={`absolute right-5 top-2 z-30 hidden rounded-full p-2 xl:block ${
              notifOpen ? "bg-[#18a558] text-white" : "hover:bg-[#e8f6ee]"
            }`}
          >
            <IoIosNotifications className="h-8 w-8" />
            {jumlah > 0 && (
              <div
                style={{ fontSize: "8px" }}
                className="absolute right-2 top-1 z-10 h-4 w-4 rounded-full bg-red-400 pt-1 text-white"
              >
                {jumlah}
              </div>
            )}
          </button>
          <div id="sidebar" className="h-full w-full">
            <Outlet data={data} />
          </div>
        </div>

        {/* Panel notifikasi: tertutup default, terbuka saat lonceng diklik */}
        {notifOpen && (
          <div
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.2)" }}
            onClick={() => setNotifOpen(false)}
          />
        )}
        <aside
          className={`fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-white text-gray-700 shadow-2xl transition-transform duration-300 sm:w-[380px] ${
            notifOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-lg font-semibold">Notifikasi</span>
            <button
              onClick={() => setNotifOpen(false)}
              className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
              title="Tutup"
            >
              <MdClose className="h-6 w-6" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Notifikasi setNotif={setNotifOpen} />
          </div>
        </aside>
      </main>
    </div>
  );
}
