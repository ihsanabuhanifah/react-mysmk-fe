import React from "react";
import { MdLock, MdVisibility, MdVisibilityOff, MdCheckCircle, MdErrorOutline } from "react-icons/md";
import axios, { syncToken } from "../../../api/axiosClient";
import { logout } from "../../../api/tokenManager";

const KOSONG = { oldPassword: "", newPassword: "", ulangi: "" };

function Kolom({ label, name, value, onChange, tipe, autoComplete, petunjuk }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-gray-800">{label}</span>
      <input
        type={tipe}
        name={name}
        required
        minLength={name === "oldPassword" ? undefined : 8}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#18a558] md:text-sm"
      />
      {petunjuk && <span className="mt-1 block text-xs text-gray-600">{petunjuk}</span>}
    </label>
  );
}

/** Ganti password siswa (PUT /password/update). Setelah berhasil semua sesi dicabut server -> login ulang. */
export default function SecuritySiswa() {
  const [form, setForm] = React.useState(KOSONG);
  const [lihat, setLihat] = React.useState(false);
  const [proses, setProses] = React.useState(false);
  const [pesan, setPesan] = React.useState(null);

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const kirim = async (e) => {
    e.preventDefault();
    setPesan(null);
    if (form.newPassword.length < 8) return setPesan({ ok: false, teks: "Password baru minimal 8 karakter." });
    if (form.newPassword !== form.ulangi) return setPesan({ ok: false, teks: "Ulangi password baru tidak sama." });
    setProses(true);
    try {
      syncToken();
      await axios.put("/password/update", { oldPassword: form.oldPassword, newPassword: form.newPassword });
      setForm(KOSONG);
      setPesan({ ok: true, teks: "Password berhasil diganti. Kamu akan diminta masuk lagi dengan password baru…" });
      setTimeout(() => logout(), 2000);
    } catch (err) {
      setPesan({ ok: false, teks: err?.response?.data?.msg || "Gagal mengganti password. Coba lagi." });
    } finally {
      setProses(false);
    }
  };

  const tipe = lihat ? "text" : "password";
  return (
    <section className="max-w-xl rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f6ee] text-[#18a558]">
          <MdLock size={20} />
        </span>
        <div>
          <p className="m-0 text-base font-bold text-gray-900">Ganti password</p>
          <p className="m-0 text-sm text-gray-600">Setelah diganti, kamu perlu masuk lagi di semua perangkat.</p>
        </div>
      </div>

      <form onSubmit={kirim} className="space-y-4">
        <Kolom label="Password lama" name="oldPassword" value={form.oldPassword} onChange={ubah} tipe={tipe} autoComplete="current-password" />
        <Kolom
          label="Password baru"
          name="newPassword"
          value={form.newPassword}
          onChange={ubah}
          tipe={tipe}
          autoComplete="new-password"
          petunjuk="Minimal 8 karakter."
        />
        <Kolom label="Ulangi password baru" name="ulangi" value={form.ulangi} onChange={ubah} tipe={tipe} autoComplete="new-password" />

        <button
          type="button"
          onClick={() => setLihat((v) => !v)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-gray-900"
        >
          {lihat ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />} {lihat ? "Sembunyikan password" : "Tampilkan password"}
        </button>

        {pesan && (
          <p
            className={`m-0 flex items-start gap-2 rounded-xl p-3 text-sm ${
              pesan.ok ? "bg-[#e8f6ee] text-[#128043]" : "bg-red-50 text-red-700"
            }`}
          >
            {pesan.ok ? <MdCheckCircle className="mt-0.5 shrink-0" /> : <MdErrorOutline className="mt-0.5 shrink-0" />}
            {pesan.teks}
          </p>
        )}

        <button
          type="submit"
          disabled={proses}
          className="w-full rounded-xl bg-[#18a558] py-3 text-sm font-bold text-white hover:bg-[#128043] disabled:opacity-60"
        >
          {proses ? "Menyimpan..." : "Simpan password baru"}
        </button>
      </form>
    </section>
  );
}
