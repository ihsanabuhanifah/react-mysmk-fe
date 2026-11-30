import React from "react";
import * as Yup from "yup";
import clsx from "clsx";
import { Formik } from "formik";
import { format, isValid, parseISO } from "date-fns";
import lodash from "lodash";
import { MdPerson, MdSave, MdUndo } from "react-icons/md";
import { useUpdateProfile } from "../../../api/siswa/profile";
import useList from "../../../hook/useList";
import LoadingKonten from "../../../components/LoadingKonten";

// Tanggal lahir bisa kosong (siswa baru) atau setengah diketik ("2005-01-1");
// format() melempar error untuk tanggal tidak valid dan membuat halaman blank.
const tanggalInput = (nilai) => {
  if (!nilai) return "";
  const tgl = parseISO(String(nilai));
  return isValid(tgl) ? format(tgl, "yyyy-MM-dd") : String(nilai);
};

const profileSchema = Yup.object().shape({
  nama_siswa: Yup.string().nullable().required("Wajib diisi"),
  nik: Yup.string().nullable().optional().min(16, "NIK harus 16 digit").max(16, "NIK harus 16 digit"),
  tempat_lahir: Yup.string().nullable().required("Wajib diisi"),
  alamat: Yup.string().nullable().optional(),
  sekolah_asal: Yup.string().nullable().optional(),
  jenis_kelamin: Yup.string().nullable().optional(),
  anak_ke: Yup.number().nullable().optional().min(1, "Minimal 1"),
  tanggal_lahir: Yup.date().nullable().optional(),
});

const kelasInput =
  "w-full rounded-xl border px-3 py-2.5 text-base text-gray-900 outline-none focus:border-[#18a558] disabled:bg-gray-50 md:text-sm";

function Kolom({ label, error, wajib, className, children }) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block text-sm font-bold text-gray-800">
        {label}
        {wajib && <span className="text-red-500"> *</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-red-600">{error}</span>}
    </label>
  );
}

export default function ProfileEdit() {
  const { profile, profileFetching } = useList();
  const { mutate, isLoading } = useUpdateProfile();
  const s = profile?.siswa;

  const initialState = {
    nama_siswa: s?.nama_siswa || "",
    nik: s?.nik || "",
    tempat_lahir: s?.tempat_lahir || "",
    alamat: s?.alamat || "",
    sekolah_asal: s?.sekolah_asal || "",
    jenis_kelamin: s?.jenis_kelamin || "",
    anak_ke: s?.anak_ke ?? "",
    tanggal_lahir: tanggalInput(s?.tanggal_lahir),
  };

  const onSubmit = (values) => {
    mutate({
      ...values,
      tanggal_lahir: tanggalInput(values.tanggal_lahir) || null,
      anak_ke: values.anak_ke === "" ? null : Number(values.anak_ke),
    });
  };

  if (profileFetching && !s) return <LoadingKonten />;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f6ee] text-[#18a558]">
          <MdPerson size={20} />
        </span>
        <div>
          <p className="m-0 text-base font-bold text-gray-900">Data diri</p>
          <p className="m-0 text-sm text-gray-600">Pastikan data sesuai dokumen resmi (akta / KK).</p>
        </div>
      </div>

      <Formik initialValues={initialState} validationSchema={profileSchema} enableReinitialize onSubmit={onSubmit}>
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue, resetForm }) => {
          const err = (k) => (touched[k] && errors[k] ? errors[k] : null);
          const berubah = !lodash.isEqual(initialState, values);
          const tepi = (k) => (err(k) ? "border-red-400" : "border-gray-200");
          const props = (k) => ({
            name: k,
            value: values[k] ?? "",
            onChange: handleChange,
            onBlur: handleBlur,
            disabled: isLoading,
            className: clsx(kelasInput, tepi(k)),
          });
          return (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Kolom label="Nama lengkap" wajib error={err("nama_siswa")} className="md:col-span-2">
                <input type="text" {...props("nama_siswa")} />
              </Kolom>
              <Kolom label="Jenis kelamin" error={err("jenis_kelamin")}>
                <select {...props("jenis_kelamin")}>
                  <option value="">— Pilih —</option>
                  <option value="laki-laki">Laki-laki</option>
                  <option value="perempuan">Perempuan</option>
                </select>
              </Kolom>
              <Kolom label="Anak ke-" error={err("anak_ke")}>
                <input type="number" min={1} {...props("anak_ke")} />
              </Kolom>
              <Kolom label="Tempat lahir" wajib error={err("tempat_lahir")}>
                <input type="text" {...props("tempat_lahir")} />
              </Kolom>
              <Kolom label="Tanggal lahir" error={err("tanggal_lahir")}>
                <input type="date" {...props("tanggal_lahir")} />
              </Kolom>
              <Kolom label="NIK" error={err("nik")}>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="16 digit angka"
                  {...props("nik")}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                    setFieldValue("nik", v);
                  }}
                />
              </Kolom>
              <Kolom label="Sekolah asal" error={err("sekolah_asal")}>
                <input type="text" {...props("sekolah_asal")} />
              </Kolom>
              <Kolom label="Alamat" error={err("alamat")} className="md:col-span-2">
                <textarea rows={3} {...props("alamat")} />
              </Kolom>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end md:col-span-2">
                <button
                  type="button"
                  onClick={() => resetForm({ values: initialState })}
                  disabled={!berubah || isLoading}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <MdUndo size={18} /> Batalkan perubahan
                </button>
                <button
                  type="submit"
                  disabled={!berubah || isLoading}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#18a558] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#128043] disabled:opacity-50"
                >
                  <MdSave size={18} /> {isLoading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          );
        }}
      </Formik>
    </section>
  );
}
