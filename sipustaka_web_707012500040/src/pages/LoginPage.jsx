import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import Alert from "../components/Alert";
import { btnPrimary, cardClass, inputClass, labelClass } from "../components/ui";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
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
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      // Sesuaikan jika API Modul 11 memakai nama lain (misal data.token)
      login(data.access_token ?? data.token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`max-w-md mx-auto my-10 p-6 sm:p-8 ${cardClass}`}>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Login ke SiPustaka</h1>
        <p className="mt-1 text-sm text-gray-500">Masuk untuk mengelola buku dan peminjaman.</p>
      </div>

      <Alert type="success">{location.state?.message}</Alert>
      <Alert>{error}</Alert>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>Alamat Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            placeholder="nama@email.com" className={inputClass} required />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata Sandi</label>
          <input id="password" name="password" type="password" value={form.password}
            onChange={handleChange} placeholder="••••••••" className={inputClass} required />
        </div>

        <button type="submit" disabled={submitting} className={`w-full ${btnPrimary}`}>
          {submitting ? "Memeriksa kredensial..." : "Masuk sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500">
        Belum memiliki akun?{" "}
        <Link to="/register" className="font-medium text-primary-600 hover:underline">Daftar di sini</Link>
      </p>
    </section>
  );
}
