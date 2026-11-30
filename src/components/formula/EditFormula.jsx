// Edit rumus LaTeX yang sudah ada di editor Quill.
// Quill menyimpan rumus sebagai satu blok (span.ql-formula[data-value]) yang tidak bisa diketik ulang,
// sehingga dulu rumus yang salah harus dihapus & dibuat ulang. Sekarang: klik rumus -> jendela edit.
import React, { useCallback, useEffect, useState } from "react";
import { Quill } from "react-quill";
import katex from "katex";
import { Modal, Button } from "semantic-ui-react";
import "./formula.css";

/** Pasang di komponen editor: const formula = useEditFormula(reactQuillRef); lalu render <ModalEditFormula {...formula} /> */
export function useEditFormula(quillRef, aktif = false) {
  const [edit, setEdit] = useState(null); // { index, value }

  useEffect(() => {
    if (!aktif) return undefined; // nonaktif = tidak memasang apa pun (mis. editor siswa)
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return undefined;
    const onClick = (e) => {
      const node = e.target?.closest?.(".ql-formula");
      if (!node || !quill.root.contains(node) || !quill.isEnabled()) return;
      const blot = Quill.find(node);
      if (!blot) return;
      e.preventDefault();
      setEdit({ index: quill.getIndex(blot), value: node.getAttribute("data-value") || "" });
    };
    quill.root.addEventListener("click", onClick);
    return () => quill.root.removeEventListener("click", onClick);
  }, [quillRef, aktif]);

  // Tombol fx di toolbar: buka jendela yang sama untuk rumus BARU (menggantikan kotak bawaan Quill)
  const bukaBaru = useCallback(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return;
    const range = quill.getSelection(true);
    setEdit({ index: range ? range.index : Math.max(0, quill.getLength() - 1), value: "", baru: true });
  }, [quillRef]);

  const ganti = useCallback(
    (latex) => {
      const quill = quillRef.current?.getEditor?.();
      if (!quill || !edit) return;
      const isi = String(latex || "").trim();
      if (!edit.baru) quill.deleteText(edit.index, 1, "user");
      if (isi) quill.insertEmbed(edit.index, "formula", isi, "user");
      quill.setSelection(edit.index + (isi ? 1 : 0), 0, "user");
      setEdit(null);
    },
    [quillRef, edit]
  );

  return { edit, bukaBaru, tutup: () => setEdit(null), simpan: ganti, hapus: () => ganti("") };
}

function Pratinjau({ latex }) {
  if (!latex.trim()) return <span className="text-sm text-gray-400">Pratinjau rumus muncul di sini</span>;
  let html = "";
  try {
    html = katex.renderToString(latex, { throwOnError: false, displayMode: true });
  } catch (e) {
    return <span className="text-sm text-red-600">Rumus tidak valid: {e.message}</span>;
  }
  // eslint-disable-next-line react/no-danger
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export function ModalEditFormula({ edit, tutup, simpan, hapus }) {
  const baru = !!edit?.baru;
  const [latex, setLatex] = useState("");
  useEffect(() => {
    if (edit) setLatex(edit.value);
  }, [edit]);
  if (!edit) return null;
  return (
    <Modal open size="small" onClose={tutup} closeIcon>
      <Modal.Header>{baru ? "Sisipkan rumus" : "Edit rumus"}</Modal.Header>
      <Modal.Content>
        <label className="mb-1 block text-sm font-semibold text-gray-700">LaTeX</label>
        <textarea
          autoFocus
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) simpan(latex);
          }}
          rows={3}
          spellCheck={false}
          className="w-full rounded-lg border border-gray-300 p-3 font-mono text-sm"
          placeholder="contoh: \frac{a}{b} + \sqrt{x^2 + 1}"
        />
        <p className="m-0 mt-1 text-xs text-gray-500">Ctrl/⌘ + Enter untuk menyimpan.</p>
        <div className="mt-4 min-h-[64px] overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
          <Pratinjau latex={latex} />
        </div>
      </Modal.Content>
      <Modal.Actions>
        {!baru && (
          <Button type="button" basic color="red" floated="left" onClick={hapus}>
            Hapus rumus
          </Button>
        )}
        <Button type="button" onClick={tutup}>
          Batal
        </Button>
        <Button type="button" color="teal" disabled={!latex.trim()} onClick={() => simpan(latex)}>
          {baru ? "Sisipkan" : "Simpan"}
        </Button>
      </Modal.Actions>
    </Modal>
  );
}
