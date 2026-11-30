import React, { useState } from "react";
import Dropzone from "react-dropzone";
import Resizer from "react-image-file-resizer";
import { uploadFile } from "../api/guru/upload";
import { Loader, Dimmer } from "semantic-ui-react";

// Foto dari kamera HP biasanya 2–5 MB -> dikecilkan dulu di browser sebelum diunggah
const kompresFoto = (file) =>
  new Promise((resolve) => {
    Resizer.imageFileResizer(file, 1280, 1280, "JPEG", 70, 0, (hasil) => resolve(hasil), "file");
  });

/**
 * jenis="file" (default, dipakai jawaban ujian): file apa saja, maks 1 MB.
 * jenis="foto" (jurnal PKL): hanya gambar, maks 15 MB, dikompres otomatis sebelum diunggah.
 */
const DropzoneFile = ({ handleDrop, jenis = "file" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const foto = jenis === "foto";

  return (
    <Dropzone
      {...(foto ? { accept: { "image/*": [] } } : {})}
      maxSize={foto ? 15 * 1024 * 1024 : 1024 * 1024}
      multiple={false}
      onDrop={async (acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length > 0 || !acceptedFiles[0]) {
          alert(foto ? "Pilih file gambar (JPG/PNG) dengan ukuran maksimal 15 MB." : "Ukuran file maksimal 1 MB.");
          return;
        }

        setIsLoading(true);
        try {
          const berkas = foto ? await kompresFoto(acceptedFiles[0]) : acceptedFiles[0];
          const res = await uploadFile(berkas);
          handleDrop(res.data.url);
        } catch (error) {
          console.error("Upload failed:", error);
          alert(error?.response?.data?.msg || "Gagal mengunggah. Periksa koneksi lalu coba lagi.");
        } finally {
          setIsLoading(false);
        }
      }}
    >
      {({ getRootProps, getInputProps, isDragActive }) => (
        <div
          {...getRootProps({
            className: `text-center border-dashed border-2 rounded-xl cursor-pointer ${
              isDragActive ? "border-[#18a558] bg-[#e8f6ee]" : "border-gray-300 hover:border-[#18a558] hover:bg-gray-50"
            } w-full p-5 col-span-4 relative`,
          })}
        >
          <input {...getInputProps()} className="w-full h-full" variant="file" type="file" />

          {isLoading ? (
            <Dimmer active inverted>
              <Loader size="small">{foto ? "Mengunggah foto..." : "Uploading..."}</Loader>
            </Dimmer>
          ) : foto ? (
            <>
              <p className="m-0 font-semibold text-gray-700">Ketuk untuk ambil / pilih foto</p>
              <p className="m-0 text-sm text-gray-500">JPG atau PNG, otomatis dikecilkan sebelum diunggah</p>
            </>
          ) : (
            <>
              <p className="text-gray-500">Upload File</p>
              <p className="italic text-sm text-gray-500">(ukuran maksimal 1 MB)</p>
            </>
          )}
        </div>
      )}
    </Dropzone>
  );
};

export default DropzoneFile;
