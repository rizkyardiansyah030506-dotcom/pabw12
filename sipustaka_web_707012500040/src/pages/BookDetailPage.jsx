import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Alert from "../components/Alert";
import BookCover from "../components/BookCover";
import { btnDanger, btnOutline, btnPrimary, cardClass, inputClass, labelClass } from "../components/ui";

function toInputDate(date) {
  return date.toISOString().slice(0, 10);
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loanForm, setLoanForm] = useState(() => ({
    tanggal_pinjam: toInputDate(new Date()),
    tanggal_kembali: toInputDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
  }));
  const [borrowing, setBorrowing] = useState(false);

  useEffect(() => {
    // GET /api/books/{id} publik; 404 -> pesan dari Laravel
    apiRequest(`/books/${id}`)
      .then((data) => setBook(unwrap(data)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.")) return;

    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBorrowing(true);
    try {
      // POST /api/loans (wajib token)
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: Number(id), ...loanForm }),
      });
      setSuccess("Buku berhasil dipinjam. Lihat di halaman Peminjaman Saya.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500">Memuat buku...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className={`max-w-xl mx-auto my-12 p-8 text-center ${cardClass}`}>
        <Alert>{error || "Buku tidak ditemukan"}</Alert>
        <Link to="/" className="text-primary-600 hover:underline font-medium">← Kembali ke katalog</Link>
      </div>
    );
  }

  const details = [
    ["Penulis", book.penulis],
    ["Penerbit", book.penerbit],
    ["Tahun Terbit", book.tahun_terbit],
    ["Stok", book.stok],
  ].filter(([, value]) => value !== undefined && value !== null && value !== "");

  return (
    <section className={`p-6 sm:p-8 ${cardClass}`}>
      <Link to="/" className="text-sm font-medium text-gray-500 hover:text-primary-600">← Kembali ke Katalog</Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr]">
        <BookCover book={book} className="w-full aspect-[3/4] rounded-lg border border-gray-200" />

        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">{book.judul}</h1>

          <dl className="mt-4 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            {details.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-gray-500">{label}</dt>
                <dd className="text-gray-900 font-medium">{value}</dd>
              </div>
            ))}
          </dl>


          <div className="mt-6">
            <Alert type="success">{success}</Alert>
            <Alert>{error}</Alert>
          </div>

          {token ? (
            <>
              {/* Tombol ubah & hapus hanya muncul setelah login */}
              <div className="flex flex-wrap gap-3 py-4 border-y border-gray-100">
                <Link to={`/books/${id}/edit`} className={btnOutline}>Ubah Buku</Link>
                <button onClick={handleDelete} disabled={deleting} className={btnDanger}>
                  {deleting ? "Menghapus..." : "Hapus Buku"}
                </button>
              </div>

              <form onSubmit={handleBorrow} className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h2 className="font-semibold text-gray-900 mb-3">Pinjam Buku Ini</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="tanggal_pinjam" className={labelClass}>Tanggal Pinjam</label>
                    <input id="tanggal_pinjam" type="date" value={loanForm.tanggal_pinjam} className={inputClass}
                      onChange={(e) => setLoanForm({ ...loanForm, tanggal_pinjam: e.target.value })} required />
                  </div>
                  <div>
                    <label htmlFor="tanggal_kembali" className={labelClass}>Tanggal Kembali</label>
                    <input id="tanggal_kembali" type="date" value={loanForm.tanggal_kembali} className={inputClass}
                      onChange={(e) => setLoanForm({ ...loanForm, tanggal_kembali: e.target.value })} required />
                  </div>
                </div>
                <button type="submit" disabled={borrowing} className={`mt-4 ${btnPrimary}`}>
                  {borrowing ? "Memproses..." : "Pinjam Buku"}
                </button>
              </form>
            </>
          ) : (
            <p className="text-sm text-gray-600">
              <Link to="/login" state={{ from: `/books/${id}` }} className="text-primary-600 font-medium hover:underline">Login</Link>{" "}
              untuk meminjam, mengubah, atau menghapus buku.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
