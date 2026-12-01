export const ROLE_PENGELOLA_UJIAN = [
  "Super Administrator",
  "Admin",
  "Kurikulum",
  "Kepala Sekolah",
];

export function checkRole(data, nama_role) {
  const allRole = Array.isArray(data?.allRole) ? data.allRole : [];
  return data?.role === nama_role || allRole.includes(nama_role);
}

export function bolehKelolaUjian(roles, teacherId) {
  const isPengelola = ROLE_PENGELOLA_UJIAN.some((nama) =>
    checkRole(roles, nama),
  );
  return isPengelola || Number(teacherId) === Number(roles?.teacher_id);
}
