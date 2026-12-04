import { Link } from "react-router-dom";
import { btnPrimary } from "../components/ui";

export default function NotFoundPage() {
  return (
    <section className="bg-white rounded-xl max-w-screen-md mx-auto my-12 p-8 text-center border border-gray-100 shadow-xs">
      <h1 className="mb-4 text-7xl lg:text-9xl font-extrabold text-primary-600">404</h1>
      <p className="mb-4 text-3xl font-bold text-gray-900">Halaman Tidak Ditemukan</p>
      <p className="mb-8 text-lg text-gray-500">Maaf, rute frontend yang Anda tuju tidak tersedia.</p>
      <Link to="/" className={btnPrimary}>Kembali ke Katalog</Link>
    </section>
  );
}
