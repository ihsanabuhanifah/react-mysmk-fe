import React, { lazy, Suspense } from "react";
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

// Halaman dimuat saat dibuka (code splitting): siswa tidak perlu mengunduh halaman guru,
// pustaka berat (PDF, Excel, grafik, editor) hanya diunduh di halaman yang memakainya.
const Jadwal = lazy(() => import("./pages/guru").then((m) => ({ default: m.Jadwal })));
const Absensi = lazy(() => import("./pages/guru").then((m) => ({ default: m.Absensi })));
const Kunjungan = lazy(() => import("./pages/guru").then((m) => ({ default: m.Kunjungan })));
const Pulang = lazy(() => import("./pages/guru").then((m) => ({ default: m.Pulang })));
const Pelanggaran = lazy(() => import("./pages/guru").then((m) => ({ default: m.Pelanggaran })));
const Prestasi = lazy(() => import("./pages/guru").then((m) => ({ default: m.Prestasi })));
const Sholat = lazy(() => import("./pages/guru").then((m) => ({ default: m.Sholat })));
const AbsensiHalaqoh = lazy(() => import("./pages/guru").then((m) => ({ default: m.AbsensiHalaqoh })));
const LaporanGuruPiket = lazy(() => import("./pages/guru").then((m) => ({ default: m.LaporanGuruPiket })));
const ListGuruPiketToday = lazy(() => import("./pages/guru").then((m) => ({ default: m.ListGuruPiketToday })));
const LihatLaporanGuruPiket = lazy(() => import("./pages/guru").then((m) => ({ default: m.LihatLaporanGuruPiket })));
const RekapAbsensi = lazy(() => import("./pages/guru").then((m) => ({ default: m.RekapAbsensi })));
const DaftarSiswa = lazy(() => import("./pages/guru").then((m) => ({ default: m.DaftarSiswa })));
const Agenda = lazy(() => import("./pages/guru").then((m) => ({ default: m.Agenda })));
const DetailSiswa = lazy(() => import("./pages/guru").then((m) => ({ default: m.DetailSiswa })));
const PengampuHalaqoh = lazy(() => import("./pages/guru").then((m) => ({ default: m.PengampuHalaqoh })));
const RekapHalaqoh = lazy(() => import("./pages/guru").then((m) => ({ default: m.RekapHalaqoh })));
const ListJadwal = lazy(() => import("./pages/guru").then((m) => ({ default: m.ListJadwal })));
const CreateJadwal = lazy(() => import("./pages/guru").then((m) => ({ default: m.CreateJadwal })));
const HalaqohSiswa = lazy(() => import("./pages/guru").then((m) => ({ default: m.HalaqohSiswa })));
const AddSiswaHalaqoh = lazy(() => import("./pages/guru").then((m) => ({ default: m.AddSiswaHalaqoh })));
const ListBankSoal = lazy(() => import("./pages/guru").then((m) => ({ default: m.ListBankSoal })));
const FormSoal = lazy(() => import("./pages/guru").then((m) => ({ default: m.FormSoal })));
const ListExam = lazy(() => import("./pages/guru").then((m) => ({ default: m.ListExam })));
const FormExam = lazy(() => import("./pages/guru").then((m) => ({ default: m.FormExam })));
const CreateSiswa = lazy(() => import("./pages/guru").then((m) => ({ default: m.CreateSiswa })));
const EditSiswa = lazy(() => import("./pages/guru").then((m) => ({ default: m.EditSiswa })));
const FiturPkl = lazy(() => import("./pages/guru").then((m) => ({ default: m.FiturPkl })));
const CreatePkl = lazy(() => import("./pages/guru").then((m) => ({ default: m.CreatePkl })));
const LaporanPklGuru = lazy(() => import("./pages/guru").then((m) => ({ default: m.LaporanPklGuru })));
const TugasLaporanPkl = lazy(() => import("./pages/guru").then((m) => ({ default: m.TugasLaporanPkl })));
const DashboardWali = lazy(() => import("./pages/wali/dashboard"));
const KehadiranWali = lazy(() => import("./pages/wali/kehadiran"));
const HalaqohWali = lazy(() => import("./pages/wali/halaqoh"));
const NilaiWali = lazy(() => import("./pages/wali/nilai"));
const NilaiDetailWali = lazy(() => import("./pages/wali/nilai").then((m) => ({ default: m.NilaiDetailWali })));
const CatatanWali = lazy(() => import("./pages/wali/catatan"));
const IzinWali = lazy(() => import("./pages/wali/izin"));
const PengumumanWali = lazy(() => import("./pages/wali/pengumuman"));
const ProfilWali = lazy(() => import("./pages/wali/profil"));
const AuditLog = lazy(() => import("./pages/guru/audit-log"));
const DaftarWali = lazy(() => import("./pages/guru/daftar-wali"));
const Kehadiran = lazy(() => import("./pages/guru/kehadiran"));
const PenilaianPage = lazy(() => import("./pages/guru/exam/PenilaianPage"));
const DashboardGuru = lazy(() => import("./pages/guru/dashboard/dashboardguru"));
const KepsekRingkasan = lazy(() => import("./pages/guru/kepsek/Ringkasan"));
const JadwalAsesmen = lazy(() => import("./pages/guru/exam/JadwalAsesmen"));
const KepsekKesiapan = lazy(() => import("./pages/guru/kepsek/Kesiapan"));
const KepsekPelaksanaan = lazy(() => import("./pages/guru/kepsek/Pelaksanaan"));
const KepsekHasil = lazy(() => import("./pages/guru/kepsek/Hasil"));
const KepsekSiswa = lazy(() => import("./pages/guru/kepsek/Siswa"));
const KepsekKinerjaGuru = lazy(() => import("./pages/guru/kepsek/KinerjaGuru"));
const DashboardSiswa = lazy(() => import("./pages/siswa/dashboard/dashboardsiswa"));
const Profile = lazy(() => import("./pages/siswa/profile"));
const ProfileEdit = lazy(() => import("./pages/siswa/profile-edit/profile-edit"));
const SecuritySiswa = lazy(() => import("./pages/siswa/security/SecuritySiswa"));
const UjianSiswa = lazy(() => import("./pages/siswa/ujian"));
const Rapor = lazy(() => import("./pages/siswa/rapor/rapor"));
const RaporDetail = lazy(() => import("./pages/siswa/rapor/raporDetail"));
const ExamPage = lazy(() => import("./pages/siswa/ujian/ExamPage"));
const HasilBelajarGuru = lazy(() => import("./pages/guru/hasil-belajar"));
const LaporanPkl = lazy(() => import("./pages/siswa/laporan-pkl/laporanpkl"));
const HasilUjian = lazy(() => import("./pages/siswa/hasil-ujian"));
const AnalisisPage = lazy(() => import("./pages/guru/exam/AnalisisPage"));
const Materi = lazy(() => import("./pages/materi/page"));
const Harian = lazy(() => import("./pages/guru/jadwal/harian"));
const ScanKehadiran = lazy(() => import("./pages/guru/scan-kehadiran"));
const HasilBelajar = lazy(() => import("./pages/guru/hasil-belajar"));
const LiveCoding = lazy(() => import("./pages/guru/Live-Coding"));
const LiveMySQL = lazy(() => import("./pages/guru/Live-MySQL"));
const TugasPklPage = lazy(() => import("./pages/siswa/tugas-pkl/page"));
const JurnalSantri = lazy(() => import("./pages/guru/fitur-siswa-pkl/jurnal"));
const UpdatePkl = lazy(() => import("./pages/guru/fitur-siswa-pkl/update-pkl"));
const CreateTugasPkl = lazy(() => import("./pages/guru/tugas-laporan-pkl/createTugas"));
const UpdateTugasPkl = lazy(() => import("./pages/guru/tugas-laporan-pkl/updateTugasPkl"));
const TugasPklNilai = lazy(() => import("./pages/guru/tugas-laporan-pkl/nilai"));
const UjianBerjalan = lazy(() => import("./pages/guru/exam/UjianBerjalan"));
const UjianHariIni = lazy(() => import("./pages/guru/exam/UjianHariIni"));
const ImportData = lazy(() => import("./pages/guru/import-data"));
const PindahKelas = lazy(() => import("./pages/guru/daftar-siswa/pindah-kelas"));
const DaftarAlumni = lazy(() => import("./pages/guru/daftar-alumni"));
const DaftarPindahSekolah = lazy(() => import("./pages/guru/daftar-pindah-sekolah"));
const DaftarGuru = lazy(() => import("./pages/guru/daftar-guru"));
const DataMaster = lazy(() => import("./pages/guru/data-master"));
const UpdateJadwal = lazy(() => import("./pages/guru/jadwal/updateJadwal").then((m) => ({ default: m.UpdateJadwal })));

function App() {
  return (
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
  );
}

export default App;

