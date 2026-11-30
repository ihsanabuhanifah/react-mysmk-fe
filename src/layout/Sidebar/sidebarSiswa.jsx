import React from "react";
import { useLocation } from "react-router-dom";
import {
  MdClose,
  MdOutlineDashboard,
  MdLaptopMac,
  MdFactCheck,
  MdMenuBook,
  MdAutoStories,
  MdPerson,
} from "react-icons/md";
import LogoMySMK from "../../components/LogoMySMK";
import { NavButton } from "./sidebarGuru";

// Susunan & gaya sama dengan SidebarGuru.
// Sidebar siswa selalu terbuka di desktop (tanpa mode ikon/pin)
export default function SidebarSiswa({ setSidebar, collapsed = false }) {
  const { pathname } = useLocation();
  const url = pathname.split("/")[2];
  const handleSidebar = () => setSidebar(false);
  const ic = "h-5 w-5";

  // path = segmen pertama URL setelah /siswa/ (dipakai untuk menandai menu aktif)
  const navigationItems = [
    {
      category: "Utama",
      items: [{ to: "dashboard", path: "dashboard", title: "Dashboard", icon: <MdOutlineDashboard className={ic} /> }],
    },
    {
      category: "Ujian & Nilai",
      items: [
        { to: "ujian", path: "ujian", title: "Ujian", icon: <MdLaptopMac className={ic} /> },
        { to: "hasil-ujian", path: "hasil-ujian", title: "Hasil Ujian", icon: <MdFactCheck className={ic} /> },
        { to: "rapor", path: "rapor", title: "Rapor", icon: <MdAutoStories className={ic} /> },
      ],
    },
    {
      category: "PKL",
      items: [{ to: "laporan-pkl", path: "laporan-pkl", title: "Jurnal Harian", icon: <MdMenuBook className={ic} /> }],
    },
    {
      category: "Akun",
      items: [{ to: "profile/edit", path: "profile", title: "Profil", icon: <MdPerson className={ic} /> }],
    },
  ];

  return (
    <div className="flex h-full flex-col bg-white shadow-lg">
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b p-4 xl:hidden">
        <LogoMySMK ukuran={36} />
        <button onClick={handleSidebar} className="rounded-full p-2 text-gray-600 hover:bg-gray-100">
          <MdClose className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop Logo */}
      <div className="relative hidden h-[88px] items-center justify-center border-b p-4 xl:flex">
        <LogoMySMK ukuran={42} />
      </div>

      {/* Navigation - Scrollable Area */}
      <div id="scrollbar" className="flex-1 overflow-y-auto">
        <nav className="px-2 py-4">
          {navigationItems.map((section) => (
            <div key={section.category} className="mb-4">
              <h3
                className={`mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-gray-500 ${
                  collapsed ? "xl:invisible xl:mb-0 xl:h-0" : ""
                }`}
              >
                {section.category}
              </h3>
              <div className="space-y-1 whitespace-nowrap">
                {section.items.map((item) => (
                  <NavButton
                    key={item.to}
                    to={item.to}
                    path={item.path}
                    title={item.title}
                    icon={item.icon}
                    handleSidebar={handleSidebar}
                    isActive={url === item.path}
                    collapsed={collapsed}
                    warnaAktif="bg-[#18a558]"
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
