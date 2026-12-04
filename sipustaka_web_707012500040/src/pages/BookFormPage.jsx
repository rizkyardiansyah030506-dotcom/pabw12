import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverUrl, hasCover, unwrap } from "../api/client";
import Alert from "../components/Alert";
import { btnPrimary, cardClass, inputClass, labelClass } from "../components/ui";

// Sama dengan aturan validasi Laravel: mimes:jpg,jpeg,png | max:2048 (KB)
const ACCEPTED_COVER = ".jpg,.jpeg,.png";
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024;

// Field buku yang dikirim ke Laravel — sesuaikan dengan kolom tabel books Modul 11
const EMPTY_FORM = { judul: "", penulis: "", penerbit: "", tahun_terbit: "", stok: "" };

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [cover, setCover] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Mode edit: ambil data buku lama, termasuk sampul dari /books/{id}/cover
  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/books/${id}`)
      .then((data) => {
        const book = unwrap(data);
        setForm(
          Object.fromEntries(Object.keys(EMPTY_FORM).map((key) => [key, book[key] ?? ""])),
        );
        if (hasCover(book)) setPreview(coverUrl(book));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Bersihkan object URL pratinjau agar tidak bocor memori
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;
    setError("");
    if (!selected) {
      setCover(null);
      return;
    }

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError("Format sampul harus jpg, jpeg, atau png.");
      event.target.value = "";
      setCover(null);
      return;
    }
    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran sampul maksimal 2 MB.");
      event.target.value = "";
      setCover(null);
      return;
    }

    setCover(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Data dikirim sebagai multipart/form-data agar sampul ikut terunggah
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (cover) formData.append("cover", cover);

    // Method spoofing: PHP hanya membaca file pada request POST
    if (isEdit) formData.append("_method", "PATCH");

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const saved = unwrap(data);
      navigate(`/books/${saved?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500">Memuat form...</p>
      </div>
    );
  }

  return (
    <section className={`max-w-3xl mx-auto p-6 sm:p-8 ${cardClass}`}>
      <Link to={isEdit ? `/books/${id}` : "/"} className="text-sm font-medium text-gray-500 hover:text-primary-600">
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold text-gray-900">{isEdit ? "Ubah Buku" : "Tambah Buku Baru"}</h1>

      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[1fr_200px]">
        <div className="space-y-4">
          <div>
            <label htmlFor="judul" className={labelClass}>Judul Buku</label>
            <input id="judul" name="judul" value={form.judul} onChange={handleChange} className={inputClass} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="penulis" className={labelClass}>Penulis</label>
              <input id="penulis" name="penulis" value={form.penulis} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="penerbit" className={labelClass}>Penerbit</label>
              <input id="penerbit" name="penerbit" value={form.penerbit} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="tahun_terbit" className={labelClass}>Tahun Terbit</label>
              <input id="tahun_terbit" name="tahun_terbit" type="number" value={form.tahun_terbit} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="stok" className={labelClass}>Stok</label>
              <input id="stok" name="stok" type="number" min="0" value={form.stok} onChange={handleChange} className={inputClass} required />
            </div>
          </div>

          <div>
            <label htmlFor="cover" className={labelClass}>Sampul (opsional, jpg/jpeg/png, maks. 2 MB)</label>
            <input id="cover" name="cover" type="file" accept={ACCEPTED_COVER} onChange={handleCoverChange}
              className={inputClass} />
            {isEdit && <p className="mt-1 text-xs text-gray-500">Kosongkan jika tidak ingin mengganti sampul.</p>}
          </div>

          <button type="submit" disabled={submitting} className={`w-full ${btnPrimary}`}>
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
          </button>
        </div>

        {/* Pratinjau sampul */}
        <div>
          <p className={labelClass}>Pratinjau Sampul</p>
          {preview ? (
            <img src={preview} alt="Pratinjau sampul" className="w-full aspect-[3/4] object-cover rounded-lg border border-gray-200" />
          ) : (
            <div className="w-full aspect-[3/4] rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-xs text-gray-400 text-center p-3">
              Belum ada sampul dipilih
            </div>
          )}
        </div>
      </form>
    </section>
  );
}
