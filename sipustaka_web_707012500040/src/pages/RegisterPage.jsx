import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import Alert from "../components/Alert";
import { btnPrimary, cardClass, inputClass, labelClass } from "../components/ui";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // 201 Created -> ke halaman login; 409 (email sudah ada) / 422 -> pesan error
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });

      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`max-w-md mx-auto my-10 p-6 sm:p-8 ${cardClass}`}>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Buat Akun SiPustaka</h1>
        <p className="mt-1 text-sm text-gray-500">Daftar untuk mengelola buku dan meminjam buku.</p>
      </div>

      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelClass}>Nama Lengkap</label>
          <input id="name" name="name" value={form.name} onChange={handleChange}
            placeholder="Budi Santoso" className={inputClass} required />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Alamat Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            placeholder="nama@email.com" className={inputClass} required />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata Sandi (min. 8 karakter)</label>
          <input id="password" name="password" type="password" value={form.password}
            onChange={handleChange} placeholder="••••••••" className={inputClass} required />
        </div>

        <button type="submit" disabled={submitting} className={`w-full ${btnPrimary}`}>
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        Sudah memiliki akun?{" "}
        <Link to="/login" className="font-medium text-primary-600 hover:underline">Login di sini</Link>
      </p>
    </section>
  );
}
