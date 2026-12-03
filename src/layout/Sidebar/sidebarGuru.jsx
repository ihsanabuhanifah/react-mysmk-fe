import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { formatTahun } from "../../utils";
import {
  MdClose,
  MdPushPin,
  MdOutlinePushPin,
  MdOutlineDashboard,
  MdMonitor,
  MdClass,
  MdGroups,
  MdEventAvailable,
  MdMenuBook,
  MdHowToReg,
  MdFingerprint,
  MdQuiz,
  MdAssignment,
  MdToday,
  MdTimer,
  MdInsights,
  MdSpaceDashboard,
  MdEventNote,
  MdFactCheck,
  MdPendingActions,
  MdBarChart,
  MdPersonSearch,
  MdWorkspacePremium,
  MdMosque,
  MdGavel,
  MdEmojiEvents,
  MdDirectionsWalk,
  MdFamilyRestroom,
  MdBusinessCenter,
  MdAssignmentInd,
  MdUploadFile,
  MdSchool,
  MdBadge,
  MdTune,
  MdHistory,
  MdBugReport,
  MdSupervisorAccount,
  MdCalendarMonth,
  MdExitToApp,
} from "react-icons/md";
import { checkRole } from "../../utils";
import { bolehLihatDashboardKepsek } from "../../utils/aksesKepsek";
import LogoMySMK from "../../components/LogoMySMK";
import useList from "../../hook/useList";

// collapsed = hanya ikon (desktop, saat tidak di-hover & tidak dikunci)
export default function SidebarGuru({ setSidebar, collapsed = false, pinned = false, onTogglePin }) {
  let date = new Date();
  const { roles } = useList();
  const { pathname } = useLocation();
  const url = pathname.split("/")[2];
  // path lengkap setelah /guru/ (mis. "kepsek/hasil") untuk menu bertingkat
  const subPath = pathname.split("/").slice(2).filter(Boolean).join("/");

  const handleSidebar = () => setSidebar(false);

  const GURU = ["Guru"];
  const ADMIN = ["Admin", "Super Administrator"];
  const ic = "h-5 w-5";

  // path = segmen pertama URL setelah /guru/ (dipakai untuk menandai menu aktif)
  const navigationItems = [
    {
      category: "Utama",
      items: [
        { to: "dashboard", path: "dashboard", title: "Dashboard", icon: <MdOutlineDashboard className={ic} />, roles: GURU },
      ],
    },
    {
      // Menu khusus Kepala Sekolah (+ akun pratinjau di utils/aksesKepsek.js)
      category: "Kepala Sekolah",
      items: [
        { to: "kepsek", path: "kepsek", title: "Ringkasan", icon: <MdSpaceDashboard className={ic} />, kepsek: true, exact: true },
        { to: "kepsek/kesiapan", path: "kepsek/kesiapan", title: "Kesiapan Ujian", icon: <MdFactCheck className={ic} />, kepsek: true, exact: true },
        { to: "kepsek/pelaksanaan", path: "kepsek/pelaksanaan", title: "Pelaksanaan Ujian", icon: <MdPendingActions className={ic} />, kepsek: true, exact: true },
        { to: "kepsek/hasil", path: "kepsek/hasil", title: "Hasil Asesmen", icon: <MdBarChart className={ic} />, kepsek: true, exact: true },
        { to: "kepsek/siswa", path: "kepsek/siswa", title: "Nilai Siswa", icon: <MdPersonSearch className={ic} />, kepsek: true, exact: true },
        { to: "kepsek/guru", path: "kepsek/guru", title: "Kinerja Guru", icon: <MdWorkspacePremium className={ic} />, kepsek: true, exact: true },
      ],
    },
    {
      category: "Kelas & Santri",
      items: [
        { to: "halaqoh-siswa", path: "halaqoh-siswa", title: "Daftar Halaqoh", icon: <MdGroups className={ic} />, roles: GURU },
        { to: "monitor/harian", path: "monitor", title: "Monitor KBM", icon: <MdMonitor className={ic} />, roles: GURU },
        { to: "jadwal", path: "jadwal", title: "Jadwal Pelajaran", icon: <MdCalendarMonth className={ic} />, roles: GURU },
      ],
    },
    {
      category: "Absensi",
      items: [
        { to: "absensi", path: "absensi", title: "Absensi KBM", icon: <MdEventAvailable className={ic} />, roles: GURU },
        { to: `halaqoh/absensi/${formatTahun(date)}`, path: "halaqoh", title: "Absensi Halaqoh", icon: <MdMenuBook className={ic} />, roles: GURU },
        { to: "pengampu/halaqoh/absensi", path: "pengampu", title: "Absensi Pengampu", icon: <MdHowToReg className={ic} />, roles: GURU },
        // Disembunyikan: absensi guru sudah pindah ke mesin fingerprint (halaman /guru/kehadiran-guru tetap ada).
        // { to: "kehadiran-guru", path: "kehadiran-guru", title: "Absensi Guru", icon: <MdFingerprint className={ic} />, roles: GURU },
      ],
    },
    {
      category: "Ujian & Penilaian",
      items: [
        { to: "bank-soal", path: "bank-soal", title: "Bank Soal", icon: <MdQuiz className={ic} />, roles: GURU },
        { to: "exam", path: "exam", title: "Assesmen", icon: <MdAssignment className={ic} />, roles: GURU },
        { to: "ujian-hari-ini", path: "ujian-hari-ini", title: "Ujian Hari Ini", icon: <MdToday className={ic} />, roles: GURU },
        { to: "ujian-berjalan", path: "ujian-berjalan", title: "Ujian Berjalan", icon: <MdTimer className={ic} />, roles: GURU },
        { to: "pemantauan-ujian", path: "pemantauan-ujian", title: "Pemantauan Ujian", icon: <MdMonitor className={ic} />, roles: GURU },
        // Disembunyikan sementara (halaman /guru/jadwal-asesmen tetap ada). Hapus komentar untuk menampilkan lagi.
        // { to: "jadwal-asesmen", path: "jadwal-asesmen", title: "Jadwal Asesmen", icon: <MdEventNote className={ic} />, roles: GURU },
        { to: "hasil-belajar", path: "hasil-belajar", title: "Hasil Belajar", icon: <MdInsights className={ic} />, roles: GURU },
      ],
    },
    {
      category: "Kesantrian",
      items: [
        { to: "sholat", path: "sholat", title: "Sholat", icon: <MdMosque className={ic} />, roles: GURU },
        { to: "pelanggaran", path: "pelanggaran", title: "Pelanggaran", icon: <MdGavel className={ic} />, roles: GURU },
        { to: "prestasi", path: "prestasi", title: "Prestasi", icon: <MdEmojiEvents className={ic} />, roles: GURU },
      ],
    },
    {
      category: "Perizinan",
      items: [
        { to: "perizinan-pulang", path: "perizinan-pulang", title: "Izin Pulang", icon: <MdDirectionsWalk className={ic} />, roles: GURU },
        { to: "perizinan-kunjungan", path: "perizinan-kunjungan", title: "Kunjungan", icon: <MdFamilyRestroom className={ic} />, roles: GURU },
      ],
    },
    {
      category: "PKL & Laporan",
      items: [
        { to: "fitur-siswa-pkl", path: "fitur-siswa-pkl", title: "Siswa PKL", icon: <MdBusinessCenter className={ic} />, roles: GURU },
        { to: "laporan-pkl", path: "laporan-pkl", title: "Jurnal PKL Santri", icon: <MdMenuBook className={ic} />, roles: GURU },
        { to: "laporan-guru-piket", path: "laporan-guru-piket", title: "Laporan Guru Piket", icon: <MdAssignmentInd className={ic} />, roles: GURU },
      ],
    },
    {
      category: "Administrasi",
      items: [
        { to: "daftar-siswa", path: "daftar-siswa", title: "Daftar Siswa", icon: <MdClass className={ic} />, roles: GURU },
        { to: "daftar-alumni", path: "daftar-alumni", title: "Daftar Alumni", icon: <MdSchool className={ic} />, roles: GURU },
        { to: "daftar-pindah-sekolah", path: "daftar-pindah-sekolah", title: "Siswa Pindah Sekolah", icon: <MdExitToApp className={ic} />, roles: GURU },
        { to: "daftar-guru", path: "daftar-guru", title: "Daftar Guru", icon: <MdBadge className={ic} />, roles: GURU },
        { to: "data-master", path: "data-master", title: "Data Master", icon: <MdTune className={ic} />, roles: ADMIN },
        { to: "import-data", path: "import-data", title: "Import Data", icon: <MdUploadFile className={ic} />, roles: ADMIN },
        { to: "daftar-wali", path: "daftar-wali", title: "Daftar Wali", icon: <MdSupervisorAccount className={ic} />, roles: ADMIN },
        { to: "audit-log", path: "audit-log", title: "Audit Log", icon: <MdHistory className={ic} />, roles: ADMIN },
        { to: "log-aplikasi", path: "log-aplikasi", title: "Log Aplikasi", icon: <MdBugReport className={ic} />, roles: ADMIN },
      ],
    },
  ];

  const canSee = (item) =>
    item.kepsek ? bolehLihatDashboardKepsek(roles) : item.roles.some((r) => checkRole(roles, r));
  const visibleSections = navigationItems
    .map((section) => ({ ...section, items: section.items.filter(canSee) }))
    .filter((section) => section.items.length > 0);

  return (
    <div className="flex h-full flex-col bg-white shadow-lg">

      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b p-4 lg:hidden">
        <LogoMySMK ukuran={36} />
        <button
          onClick={handleSidebar}
          className="rounded-full p-2 text-gray-600 hover:bg-gray-100"
        >
          <MdClose className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop Logo + pengunci */}
      <div className="relative hidden h-[88px] items-center justify-center border-b p-4 xl:flex">
        {collapsed ? (
          <LogoMySMK varian="ikon" ukuran={40} />
        ) : (
          <>
            <LogoMySMK ukuran={42} />
            <button
              type="button"
              onClick={onTogglePin}
              title={pinned ? "Lepas kunci (sidebar menutup otomatis)" : "Kunci sidebar agar tetap terbuka"}
              className={`absolute right-2 top-2 rounded-full p-1.5 ${
                pinned ? "bg-[#18a558] text-white" : "text-gray-500 hover:bg-[#e8f6ee] hover:text-[#128043]"
              }`}
            >
              {pinned ? <MdPushPin className="h-4 w-4" /> : <MdOutlinePushPin className="h-4 w-4" />}
            </button>
          </>
        )}
      </div>

      {/* Navigation - Scrollable Area */}
      <div id="scrollbar" className="flex-1 overflow-y-auto ">
        <nav className="px-2 py-4">
          {visibleSections.map((section) => (
            <div key={section.category} className="mb-4">
              <h3
                className={`mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-gray-500 ${
                  collapsed ? "xl:invisible xl:h-0 xl:mb-0" : ""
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
                    isActive={item.exact ? subPath === item.path : url === item.path}
                    collapsed={collapsed}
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

// warnaAktif: kelas latar menu aktif (guru teal; siswa memakai hijau logo)
export function NavButton({ to, path, title, icon, handleSidebar, isActive, collapsed, warnaAktif = "bg-[#18a558]" }) {
  const navigate = useNavigate();

  const handleClick = () => {
    handleSidebar();
    navigate(to);
  };

  return (
    <button
      onClick={handleClick}
      title={title}
      className={`flex w-full items-center rounded-lg px-4 py-3 text-sm transition-colors ${
        collapsed ? "xl:justify-center xl:px-0" : ""
      } ${
        isActive
          ? `${warnaAktif} text-white font-medium`
          : "text-gray-600 hover:bg-gray-50"
      }`}
    >
      <div className={isActive ? "text-white" : "text-gray-500"}>
        {icon}
      </div>
      <span className={`ml-3 ${collapsed ? "xl:hidden" : ""}`}>{title}</span>
    </button>
  );
}


export function LogoutButton({ title, logo, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center rounded-lg px-4 py-3 text-sm text-blue-100 transition-colors duration-200 hover:bg-blue-600 hover:text-white"
    >
      <div className="text-blue-300">{logo}</div>
      <span className="ml-3 font-medium">{title}</span>
    </button>
  );
}