import React, { Suspense } from "react";
import LoadingKonten from "./components/LoadingKonten";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/login";
import Home from "./pages/landing";
import LupaPassword from "./pages/auth/lupa-password";
import ResetPassword from "./pages/auth/reset-password";
import Guru from "./layout/guru";
import Siswa from "./layout/siswa";
import "react-quill/dist/quill.snow.css";
import "katex/dist/katex.min.css";


import NotFound from "./pages/NotFound";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectRoute from "./routers/ProtectRoute";
import LayoutWali from "./layout/wali";
import ProtectLogin from "./routers/ProtectLogin";
import { SocketProvider } from "./SocketProvider";
import DetailBarisTabel from "./components/DetailBarisTabel";
import ErrorBoundary from "./components/ErrorBoundary";
import { pasangGlobalErrorListener } from "./utils/clientErrorReporter";
import lazyAman from "./utils/lazyAman";

pasangGlobalErrorListener();

// Halaman dimuat saat dibuka (code splitting): siswa tidak perlu mengunduh halaman guru,
// pustaka berat (PDF, Excel, grafik, editor) hanya diunduh di halaman yang memakainya.
const Jadwal = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Jadwal })));
const Absensi = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Absensi })));
const Kunjungan = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Kunjungan })));
const Pulang = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Pulang })));
const Pelanggaran = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Pelanggaran })));
const Prestasi = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Prestasi })));
const Sholat = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Sholat })));
const AbsensiHalaqoh = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.AbsensiHalaqoh })));
const LaporanGuruPiket = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.LaporanGuruPiket })));
const ListGuruPiketToday = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.ListGuruPiketToday })));
const LihatLaporanGuruPiket = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.LihatLaporanGuruPiket })));
const RekapAbsensi = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.RekapAbsensi })));
const DaftarSiswa = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.DaftarSiswa })));
const Agenda = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.Agenda })));
const DetailSiswa = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.DetailSiswa })));
const PengampuHalaqoh = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.PengampuHalaqoh })));
const RekapHalaqoh = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.RekapHalaqoh })));
const ListJadwal = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.ListJadwal })));
const CreateJadwal = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.CreateJadwal })));
const HalaqohSiswa = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.HalaqohSiswa })));
const AddSiswaHalaqoh = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.AddSiswaHalaqoh })));
const ListBankSoal = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.ListBankSoal })));
const FormSoal = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.FormSoal })));
const ListExam = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.ListExam })));
const FormExam = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.FormExam })));
const CreateSiswa = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.CreateSiswa })));
const EditSiswa = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.EditSiswa })));
const FiturPkl = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.FiturPkl })));
const CreatePkl = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.CreatePkl })));
const LaporanPklGuru = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.LaporanPklGuru })));
const TugasLaporanPkl = lazyAman(() => import("./pages/guru").then((m) => ({ default: m.TugasLaporanPkl })));
const DashboardWali = lazyAman(() => import("./pages/wali/dashboard"));
const KehadiranWali = lazyAman(() => import("./pages/wali/kehadiran"));
const HalaqohWali = lazyAman(() => import("./pages/wali/halaqoh"));
const NilaiWali = lazyAman(() => import("./pages/wali/nilai"));
const NilaiDetailWali = lazyAman(() => import("./pages/wali/nilai").then((m) => ({ default: m.NilaiDetailWali })));
const CatatanWali = lazyAman(() => import("./pages/wali/catatan"));
const IzinWali = lazyAman(() => import("./pages/wali/izin"));
const PengumumanWali = lazyAman(() => import("./pages/wali/pengumuman"));
const ProfilWali = lazyAman(() => import("./pages/wali/profil"));
const AuditLog = lazyAman(() => import("./pages/guru/audit-log"));
const LogAplikasi = lazyAman(() => import("./pages/guru/log-aplikasi"));
const DaftarWali = lazyAman(() => import("./pages/guru/daftar-wali"));
const Kehadiran = lazyAman(() => import("./pages/guru/kehadiran"));
const PenilaianPage = lazyAman(() => import("./pages/guru/exam/PenilaianPage"));
const DashboardGuru = lazyAman(() => import("./pages/guru/dashboard/dashboardguru"));
const KepsekRingkasan = lazyAman(() => import("./pages/guru/kepsek/Ringkasan"));
const JadwalAsesmen = lazyAman(() => import("./pages/guru/exam/JadwalAsesmen"));
const KepsekKesiapan = lazyAman(() => import("./pages/guru/kepsek/Kesiapan"));
const KepsekPelaksanaan = lazyAman(() => import("./pages/guru/kepsek/Pelaksanaan"));
const KepsekHasil = lazyAman(() => import("./pages/guru/kepsek/Hasil"));
const KepsekSiswa = lazyAman(() => import("./pages/guru/kepsek/Siswa"));
const KepsekKinerjaGuru = lazyAman(() => import("./pages/guru/kepsek/KinerjaGuru"));
const DashboardSiswa = lazyAman(() => import("./pages/siswa/dashboard/dashboardsiswa"));
const Profile = lazyAman(() => import("./pages/siswa/profile"));
const ProfileEdit = lazyAman(() => import("./pages/siswa/profile-edit/profile-edit"));
const SecuritySiswa = lazyAman(() => import("./pages/siswa/security/SecuritySiswa"));
const UjianSiswa = lazyAman(() => import("./pages/siswa/ujian"));
const Rapor = lazyAman(() => import("./pages/siswa/rapor/rapor"));
const RaporDetail = lazyAman(() => import("./pages/siswa/rapor/raporDetail"));
const ExamPage = lazyAman(() => import("./pages/siswa/ujian/ExamPage"));
const HasilBelajarGuru = lazyAman(() => import("./pages/guru/hasil-belajar"));
const LaporanPkl = lazyAman(() => import("./pages/siswa/laporan-pkl/laporanpkl"));
const HasilUjian = lazyAman(() => import("./pages/siswa/hasil-ujian"));
const AnalisisPage = lazyAman(() => import("./pages/guru/exam/AnalisisPage"));
const Materi = lazyAman(() => import("./pages/materi/page"));
const Harian = lazyAman(() => import("./pages/guru/jadwal/harian"));
const ScanKehadiran = lazyAman(() => import("./pages/guru/scan-kehadiran"));
const HasilBelajar = lazyAman(() => import("./pages/guru/hasil-belajar"));
const LiveCoding = lazyAman(() => import("./pages/guru/Live-Coding"));
const LiveMySQL = lazyAman(() => import("./pages/guru/Live-MySQL"));
const TugasPklPage = lazyAman(() => import("./pages/siswa/tugas-pkl/page"));
const JurnalSantri = lazyAman(() => import("./pages/guru/fitur-siswa-pkl/jurnal"));
const UpdatePkl = lazyAman(() => import("./pages/guru/fitur-siswa-pkl/update-pkl"));
const CreateTugasPkl = lazyAman(() => import("./pages/guru/tugas-laporan-pkl/createTugas"));
const UpdateTugasPkl = lazyAman(() => import("./pages/guru/tugas-laporan-pkl/updateTugasPkl"));
const TugasPklNilai = lazyAman(() => import("./pages/guru/tugas-laporan-pkl/nilai"));
const UjianBerjalan = lazyAman(() => import("./pages/guru/exam/UjianBerjalan"));
const UjianHariIni = lazyAman(() => import("./pages/guru/exam/UjianHariIni"));
const PemantauanUjian = lazyAman(() => import("./pages/guru/exam/PemantauanUjian"));
const ImportData = lazyAman(() => import("./pages/guru/import-data"));
const PindahKelas = lazyAman(() => import("./pages/guru/daftar-siswa/pindah-kelas"));
const DaftarAlumni = lazyAman(() => import("./pages/guru/daftar-alumni"));
const DaftarPindahSekolah = lazyAman(() => import("./pages/guru/daftar-pindah-sekolah"));
const DaftarGuru = lazyAman(() => import("./pages/guru/daftar-guru"));
const DataMaster = lazyAman(() => import("./pages/guru/data-master"));
const UpdateJadwal = lazyAman(() => import("./pages/guru/jadwal/updateJadwal").then((m) => ({ default: m.UpdateJadwal })));

function App() {
  return (
    <ErrorBoundary>
    <div className="font-poppins">
     <SocketProvider> <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      {/* HP: ketuk baris tabel -> lembar detail (tidak perlu geser ke kanan) */}
      <DetailBarisTabel />
      <Suspense fallback={<LoadingKonten teks="Memuat halaman..." className="min-h-screen" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/live-coding" element={<LiveCoding />} />
        <Route path="/live-sql" element={<LiveMySQL />} />

        <Route
          path="/login"
          element={
            <ProtectLogin>
              <Login />
            </ProtectLogin>
          }
        />
        <Route
          path="/lupa-password"
          element={
            <ProtectLogin>
              <LupaPassword />
            </ProtectLogin>
          }
        />
        <Route
          path="/reset-password"
          element={
            <ProtectLogin>
              <ResetPassword />
            </ProtectLogin>
          }
        />

      
          <Route
            path="/guru"
            element={
              <ProtectRoute userRole="Guru Musyrif">
                <Guru />
              </ProtectRoute>
            }
          >
            <Route path="dashboard" element={<DashboardGuru />} />
            {/* Menu Kepala Sekolah (akses dicek di backend; menu tampil lewat aksesKepsek) */}
            <Route path="jadwal-asesmen" element={<JadwalAsesmen />} />
            <Route path="kepsek" element={<KepsekRingkasan />} />
            <Route path="kepsek/kesiapan" element={<KepsekKesiapan />} />
            <Route path="kepsek/pelaksanaan" element={<KepsekPelaksanaan />} />
            <Route path="kepsek/hasil" element={<KepsekHasil />} />
            <Route path="kepsek/siswa" element={<KepsekSiswa />} />
            <Route path="kepsek/guru" element={<KepsekKinerjaGuru />} />
            <Route path="dashboard-kepsek" element={<Navigate to="/guru/kepsek" replace />} />
           
            <Route path="materi" element={<Materi />} />
            <Route path="kehadiran-guru" element={<Kehadiran />} />
            <Route path="daftar-siswa" element={<DaftarSiswa />} />
            <Route path="daftar-siswa/tambah-kelas" element={<CreateSiswa />} />
            <Route path="daftar-siswa/pindah-kelas" element={<PindahKelas />} />
            <Route path="daftar-alumni" element={<DaftarAlumni />} />
            <Route path="daftar-pindah-sekolah" element={<DaftarPindahSekolah />} />
            <Route path="daftar-guru" element={<DaftarGuru />} />
            <Route path="data-master" element={<DataMaster />} />
            <Route path="audit-log" element={<AuditLog />} />
            <Route path="log-aplikasi" element={<LogAplikasi />} />
            <Route path="daftar-wali" element={<DaftarWali />} />
            <Route path="daftar-siswa/detail/:id" element={<DetailSiswa />} />
            <Route
              path="daftar-siswa/update-siswa/:id"
              element={<EditSiswa />}
            />
            {/* <Route path="daftar-siswa/siswa/profile/" element={<ProfileSiswa />} /> */}
            <Route path="absensi" element={<Jadwal />} />
            <Route path="monitor/harian" element={<Harian />} />
            <Route path="halaqoh-siswa" element={<HalaqohSiswa />} />
            <Route path="halaqoh-siswa/tambah" element={<AddSiswaHalaqoh />} />
            <Route path="jadwal" element={<ListJadwal />} />
            <Route path="jadwal/tambah" element={<CreateJadwal />} />
            <Route path="jadwal/update/:id" element={<UpdateJadwal />} />
            <Route
              path="absensi/jadwal/*"
              element={<Navigate to="/guru/jadwal" replace />}
            />
            <Route path="perizinan-kunjungan" element={<Kunjungan />} />
            <Route path="perizinan-pulang" element={<Pulang />} />
            <Route path="pelanggaran" element={<Pelanggaran />} />
            <Route path="prestasi" element={<Prestasi />} />
            <Route
              path="halaqoh/absensi/:tanggal"
              element={<AbsensiHalaqoh />}
            />
            <Route
              path="pengampu/halaqoh/absensi"
              element={<PengampuHalaqoh />}
            />{" "}
            <Route path="bank-soal" element={<ListBankSoal />} />
            <Route path="bank-soal/tambah" element={<FormSoal />} />
            <Route path="bank-soal/update/:id" element={<FormSoal />} />
            <Route path="exam" element={<ListExam />} />
              <Route path="ujian-berjalan" element={<UjianBerjalan />} />
                <Route path="ujian-hari-ini" element={<UjianHariIni />} />
                <Route path="pemantauan-ujian" element={<PemantauanUjian />} />
            <Route path="hasil-belajar" element={<HasilBelajarGuru />} />
            <Route path="exam/tambah" element={<FormExam />} />
            <Route
              path="exam/penilaian/:id/:mapel"
              element={<PenilaianPage />}
            />
            <Route path="exam/update/:id" element={<FormExam />} />
            <Route path="exam/copy/:id" element={<FormExam />} />
            <Route path="exam/analisis/:id/:mapel" element={<AnalisisPage />} />
            <Route path="halaqoh/absensi/rekap" element={<RekapHalaqoh />} />
            <Route
              path="pengampu/halaqoh/absensi"
              element={<PengampuHalaqoh />}
            />
            <Route path="sholat" element={<Sholat />} />
            <Route path="import-data" element={<ImportData />} />
            <Route path="laporan-guru-piket" element={<ListGuruPiketToday />} />
            <Route path="absensi/rekap-kehadiran" element={<RekapAbsensi />} />
            <Route path="absensi/rekap-agenda" element={<Agenda />} />
            <Route
              path="laporan-guru-piket/buat-laporan/:id/:tanggal"
              element={<LaporanGuruPiket />}
            />
            <Route
              path="laporan-guru-piket/lihat-laporan/:id/:tanggal"
              element={<LihatLaporanGuruPiket />}
            />
            <Route
              path="absensi/:kelas_id/:mapel_id/:tanggal"
              element={<Absensi />}
            />
           
            <Route path="face" element={<ScanKehadiran />} />
            <Route path="fitur-siswa-pkl" element={<FiturPkl />} />
            <Route path="fitur-siswa-pkl/tambah" element={<CreatePkl />} />
            <Route path="fitur-siswa-pkl/update/:id" element={<UpdatePkl />} />
            <Route path="fitur-siswa-pkl/jurnal" element={<JurnalSantri />} />
            <Route path="laporan-pkl" element={<LaporanPklGuru />} />
            <Route path="tugas-laporan-pkl" element={<TugasLaporanPkl />} />
            <Route
              path="tugas-laporan-pkl/tambah"
              element={<CreateTugasPkl />}
            />
            <Route
              path="tugas-laporan-pkl/nilai/:id"
              element={<TugasPklNilai />}
            />
            <Route
              path="tugas-laporan-pkl/update/:id"
              element={<UpdateTugasPkl />}
            />
          </Route>
          <Route
            path="/siswa"
            element={
              <ProtectRoute userRole="Santri">
                <Siswa />
              </ProtectRoute>
            }
          >
            <Route path="dashboard" element={<DashboardSiswa />} />
            <Route path="laporan-pkl" element={<LaporanPkl />} />
            <Route path="tugas-pkl" element={<TugasPklPage />} />
            fitur-pkl-santri
            <Route path="ujian" element={<UjianSiswa />} />
            <Route path="ujian/:id/" element={<ExamPage />} />
            <Route path="profile" element={<Profile />}>
              <Route path="edit" element={<ProfileEdit />} />
              <Route path="security" element={<SecuritySiswa />} />
            </Route>
            <Route path="hasil-belajar" element={<HasilBelajar />} />
            <Route
              path="hasil-belajar/:id_mapel"
              element={<HasilBelajarGuru />}
            />
            <Route path="hasil-ujian" element={<HasilUjian />} />
            <Route path="rapor" element={<Rapor />} />
            <Route path="rapor/:id_mapel/:ta_id" element={<RaporDetail />} />
          </Route>
       
        <Route
          path="/wali"
          element={
            <ProtectRoute userRole="Wali Siswa">
              <LayoutWali />
            </ProtectRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardWali />} />
          <Route path="kehadiran" element={<KehadiranWali />} />
          <Route path="halaqoh" element={<HalaqohWali />} />
          <Route path="nilai" element={<NilaiWali />} />
          <Route path="nilai/:mapel_id/:kelas_id/:ta_id" element={<NilaiDetailWali />} />
          <Route path="catatan" element={<CatatanWali />} />
          <Route path="kunjungan" element={<IzinWali jenis="kunjungan" />} />
          <Route path="pulang" element={<IzinWali jenis="pulang" />} />
          <Route path="pengumuman" element={<PengumumanWali />} />
          <Route path="profil" element={<ProfilWali />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense></SocketProvider>
    </div>
    </ErrorBoundary>
  );
}

export default App;

