export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Pesan default per status code jika Laravel tidak mengirim "message"
const STATUS_MESSAGES = {
  401: "Sesi tidak valid atau email/password salah. Silakan login kembali.",
  403: "Anda tidak memiliki hak akses untuk melakukan aksi ini.",
  404: "Data tidak ditemukan.",
  409: "Data bentrok dengan data yang sudah ada.",
  422: "Data yang dikirim tidak valid.",
};

/**
 * Satu-satunya pintu komunikasi ReactJS -> REST API SiPustaka (Laravel).
 * Dipakai untuk endpoint auth, books, dan loans.
 */
export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    // Accept wajib agar Laravel selalu membalas dalam format JSON
    Accept: "application/json",
    // FormData (upload sampul) tidak boleh diberi Content-Type manual
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // 401 pada request bertoken = token Sanctum sudah tidak berlaku
    if (response.status === 401 && token) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    // 422 Laravel: { message, errors: { field: [pesan] } }
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

    const message =
      validationMessage ||
      data?.message ||
      STATUS_MESSAGES[response.status] ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}

// Laravel bisa membalas array langsung atau dibungkus { data: [...] }
export function unwrap(data) {
  if (data && !Array.isArray(data) && "data" in data) return data.data;
  return data;
}

// URL sampul selalu diambil dari endpoint GET /api/books/{id}/cover
export function coverUrl(book) {
  const version = book?.updated_at ? `?v=${encodeURIComponent(book.updated_at)}` : "";
  return `${API_URL}/books/${book.id}/cover${version}`;
}

// Model Book Laravel menambahkan cover_url (null jika tidak ada sampul)
export function hasCover(book) {
  return Boolean(book?.cover_url);
}
