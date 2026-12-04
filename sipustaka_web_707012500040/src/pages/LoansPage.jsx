import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import Alert from "../components/Alert";
import { btnDanger, btnOutline, cardClass, formatDate } from "../components/ui";

const RETURNED = "Dikembalikan";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    // GET /api/loans (wajib token) -> daftar peminjaman milik pengguna login
    apiRequest("/loans")
      .then((data) => setLoans(unwrap(data) || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleReturn(loan) {
    setError("");
    setSuccess("");
    setBusyId(loan.id);
    try {
      // PATCH /api/loans/{id} -> 403 jika bukan milik pengguna
      const data = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: RETURNED }),
      });
      const updated = unwrap(data);
      setLoans((current) =>
        current.map((item) =>
          item.id === loan.id ? { ...item, ...(updated?.id ? updated : {}), status: RETURNED } : item,
        ),
      );
      setSuccess(`Peminjaman "${loan.book?.judul ?? `#${loan.id}`}" ditandai Dikembalikan.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    setSuccess("");
    setBusyId(loan.id);
    try {
      // DELETE /api/loans/{id} -> 403 jika bukan milik pengguna
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans((current) => current.filter((item) => item.id !== loan.id));
      setSuccess("Data peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Peminjaman Saya</h1>
      <p className="mt-1 mb-6 text-gray-500">Daftar buku yang sedang dan pernah Anda pinjam.</p>

      <Alert type="success">{success}</Alert>
      <Alert>{error}</Alert>

      {loading ? (
        <p className="text-gray-500">Memuat data peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <h3 className="text-lg font-medium text-gray-900">Belum ada peminjaman</h3>
          <p className="mt-1 text-sm text-gray-500">
            Buka <Link to="/" className="text-primary-600 hover:underline">katalog</Link> lalu pilih buku untuk dipinjam.
          </p>
        </div>
      ) : (
        <div className={`overflow-x-auto ${cardClass}`}>
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => {
                const returned = loan.status === RETURNED;
                return (
                  <tr key={loan.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Link to={`/books/${loan.book_id}`} className="hover:text-primary-600">
                        {loan.book?.judul ?? `Buku #${loan.book_id}`}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{formatDate(loan.tanggal_pinjam)}</td>
                    <td className="px-4 py-3">{formatDate(loan.tanggal_kembali)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        returned ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        {loan.status ?? "Dipinjam"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {!returned && (
                          <button onClick={() => handleReturn(loan)} disabled={busyId === loan.id} className={btnOutline}>
                            Dikembalikan
                          </button>
                        )}
                        <button onClick={() => handleDelete(loan)} disabled={busyId === loan.id} className={btnDanger}>
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
