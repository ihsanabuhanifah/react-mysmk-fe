import { checkRole } from "./roles";

// Akun pratinjau (users.id) yang sementara boleh melihat Dashboard Kepala Sekolah
// walau tidak berperan Kepala Sekolah. Samakan dengan KEPSEK_PREVIEW_USER_IDS di backend.
// 4 = Ihsan Santana Wibawa (untuk melihat tampilan). Kosongkan [] bila sudah tidak perlu.
export const KEPSEK_PREVIEW_USER_IDS = [4];

export const bolehLihatDashboardKepsek = (roles) =>
  !!roles &&
  (checkRole(roles, "Kepala Sekolah") || KEPSEK_PREVIEW_USER_IDS.includes(Number(roles.id)));
