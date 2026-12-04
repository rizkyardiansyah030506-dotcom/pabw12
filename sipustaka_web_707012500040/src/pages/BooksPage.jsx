import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Alert from "../components/Alert";
import BookCover from "../components/BookCover";
import { btnPrimary } from "../components/ui";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    // GET /api/books bersifat publik (tanpa token)
    apiRequest("/books")
      .then((data) => setBooks(unwrap(data) || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const keyword = search.trim().toLowerCase();
  const filtered = books.filter((book) =>
    `${book.judul} ${book.penulis ?? ""}`.toLowerCase().includes(keyword),
  );

  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Katalog Buku</h1>
          <p className="mt-1 text-gray-500">Koleksi buku perpustakaan dari REST API SiPustaka.</p>
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul / penulis..."
            className="bg-white border border-gray-300 text-sm rounded-lg p-2.5 w-full sm:w-64"
          />
          {/* Tombol tambah hanya muncul setelah login */}
          {token && (
            <Link to="/books/new" className={`${btnPrimary} whitespace-nowrap`}>+ Tambah Buku</Link>
          )}
        </div>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-gray-200 animate-pulse">
              <div className="aspect-[3/4] bg-gray-200 rounded-t-xl" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded" />
                <div className="h-3 w-2/3 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 && !error ? (
        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
          <h3 className="text-lg font-medium text-gray-900">Belum ada buku</h3>
          <p className="mt-1 text-sm text-gray-500">
            {token ? "Tambahkan buku pertama ke katalog." : "Login untuk menambahkan buku."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((book) => (
            <Link
              key={book.id}
              to={`/books/${book.id}`}
              className="group bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <BookCover book={book} className="aspect-[3/4] w-full" />
              <div className="p-4 flex-1 flex flex-col">
                <h2 className="font-bold text-gray-900 group-hover:text-primary-600 line-clamp-2">{book.judul}</h2>
                <p className="text-sm text-gray-500 mt-1">{book.penulis}</p>
                <div className="mt-auto pt-3 flex justify-between text-xs text-gray-500">
                  <span>{book.tahun_terbit ?? ""}</span>
                  {book.stok !== undefined && <span>Stok: {book.stok}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
