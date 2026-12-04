# Panduan Pengerjaan Tugas Praktikum F.1 – SiPustaka Web (ReactJS)

> Ganti `nim` pada nama folder dengan NIM Anda, misalnya `sipustaka_web_2201234`.

## Endpoint & Field API SiPustaka (sudah dicocokkan dengan Modul 11)

Endpoint dan field berikut sudah dicocokkan dengan `route:list`, `Book.php`, dan `Loan.php` di proyek `sipustaka_api_707012500040`.

| Fitur | Endpoint | Token |
|---|---|---|
| Registrasi | `POST /api/auth/register` → `{name, email, password}` | – |
| Login | `POST /api/auth/login` → balikan `{access_token, user}` | – |
| Cek sesi | `GET /api/auth/me` | ✔ |
| Logout | `POST /api/auth/logout` | ✔ |
| Daftar/detail buku | `GET /api/books`, `GET /api/books/{id}` | – |
| Sampul buku | `GET /api/books/{id}/cover` | – |
| Tambah buku | `POST /api/books` (FormData: `judul, penulis, penerbit, tahun_terbit, stok, cover`) | ✔ |
| Ubah buku | `POST /api/books/{id}` + `_method=PATCH` | ✔ |
| Hapus buku | `DELETE /api/books/{id}` | ✔ |
| Peminjaman saya | `GET /api/loans` (balikan peminjaman milik user + relasi `book`) | ✔ |
| Pinjam buku | `POST /api/loans` → `{book_id, tanggal_pinjam, tanggal_kembali}` | ✔ |
| Kembalikan | `PATCH /api/loans/{id}` → `{status: "Dikembalikan"}` | ✔ |
| Hapus peminjaman | `DELETE /api/loans/{id}` (403 jika bukan pemilik) | ✔ |

Bagian yang perlu disesuaikan jika berbeda:
- Nama field buku → `EMPTY_FORM` di `src/pages/BookFormPage.jsx` dan `details` di `BookDetailPage.jsx`
- Nama field file sampul (`cover`) → `formData.append("cover", ...)` di `BookFormPage.jsx`
- Nama kolom sampul untuk cek "ada sampul" → `hasCover()` di `src/api/client.js`
- Nama field tanggal peminjaman (`loan_date`, `return_date`) → `BookDetailPage.jsx` & `LoansPage.jsx`
- Nama token pada respons login → `LoginPage.jsx` (`data.access_token ?? data.token`)

Respons boleh berupa array langsung **atau** `{ data: [...] }`, karena keduanya ditangani `unwrap()`.

---

## Langkah 1 – Jalankan backend Laravel SiPustaka (Laragon)
1. Buka **Laragon**, lalu klik **Start All**. Pastikan MySQL berstatus *started*.
2. Klik tombol **Terminal** di Laragon (PHP & Composer sudah ada di PATH), lalu jalankan:
   ```bash
   cd C:\laragon\www\sipustaka_api_707012500040
   php artisan serve
   ```
3. Cek `http://localhost:8000/api/books` di browser. Hasilnya harus berupa JSON.
   - **Alternatif:** jika proyek berada di `C:\laragon\www`, Laragon otomatis membuat alamat `http://sipustaka_api_707012500040.test`. Kalau memakai alamat ini, `php artisan serve` tidak perlu dijalankan, tetapi `VITE_API_URL` di Langkah 4 harus diganti menjadi `http://sipustaka_api_707012500040.test/api`. Agar lebih sederhana dan sama dengan modul, disarankan tetap memakai `php artisan serve`.
   - Untuk melihat isi database (misalnya tabel `personal_access_tokens`), klik **Database** di Laragon untuk membuka HeidiSQL.
4. Pastikan `.env` Laravel berisi:
   ```
   FRONTEND_URL=http://localhost:5173
   ```
   Setelah mengubahnya, jalankan `php artisan config:clear` lalu ulangi `php artisan serve`.

## Langkah 2 – Buat proyek Vite + React
Buka **terminal baru** (biarkan Laravel tetap berjalan):
```bash
npm create vite@latest sipustaka_web_707012500040 -- --template react
cd sipustaka_web_707012500040
npm install
npm install react-router-dom @tailwindcss/vite tailwindcss
```
Ubah `vite.config.js`:
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```
Hapus `src/App.css` dan folder `src/assets`.

## Langkah 3 – Struktur folder `src`
```
src/
├── api/client.js            ← apiRequest(), unwrap(), coverUrl()
├── auth/AuthContext.jsx     ← token, user, login(), logout(), cek /auth/me
├── components/
│   ├── Alert.jsx            ← kotak pesan error/sukses
│   ├── BookCover.jsx        ← gambar sampul dari /books/{id}/cover
│   ├── Navbar.jsx
│   └── ui.js                ← class Tailwind & formatDate()
├── pages/
│   ├── BooksPage.jsx        ← daftar buku (publik)
│   ├── BookDetailPage.jsx   ← detail + ubah/hapus + pinjam
│   ├── BookFormPage.jsx     ← tambah/ubah + upload sampul
│   ├── LoansPage.jsx        ← peminjaman saya (protected)
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   └── NotFoundPage.jsx
├── routes/ProtectedRoute.jsx
├── App.jsx
├── index.css
└── main.jsx
```

## Langkah 4 – File `.env` frontend
Di root proyek (sejajar dengan `package.json`):
```
VITE_API_URL=http://localhost:8000/api
```
Setiap kali `.env` diubah, hentikan lalu jalankan ulang `npm run dev`.

## Langkah 5 – API Client (`src/api/client.js`)
`apiRequest(path, options)` adalah satu pintu untuk semua request:
- Selalu mengirim `Accept: application/json`.
- Menambahkan `Authorization: Bearer <token>` jika ada token di localStorage.
- Jika body berupa `FormData`, `Content-Type` **tidak** diisi manual karena browser menambahkan boundary multipart sendiri.
- Jika server mati, `fetch` gagal dan muncul pesan "Tidak dapat terhubung ke server…".
- **401** dengan token: sesi dihapus dan event `auth:expired` dikirim.
- **422**: semua pesan di `errors` digabung.
- **403 / 404 / 409**: memakai `message` dari Laravel (atau pesan cadangan).

## Langkah 6–8 – AuthContext, ProtectedRoute, main.jsx
- `AuthContext.jsx` menyimpan `token` & `user` di localStorage. Setiap kali token ada (termasuk saat reload), aplikasi memanggil `GET /auth/me`, sehingga pengguna tetap login.
- `logout()` memanggil `POST /auth/logout`, lalu menghapus sesi lokal.
- `ProtectedRoute.jsx` mengalihkan pengguna tanpa token ke `/login` dan menyimpan halaman asal di `state.from`.
- `main.jsx` membungkus `<App />` dengan `<BrowserRouter>` dan `<AuthProvider>`.

## Langkah 9–11 – Navbar, Route, Styling
- Navbar untuk tamu: *Katalog Buku, Log in, Register*. Setelah login: *Peminjaman Saya, + Tambah Buku, Halo {nama}, Logout*.
- Route di `App.jsx`:
  - Publik: `/`, `/books/:id`, `/login`, `/register`
  - Protected: `/books/new`, `/books/:id/edit`, `/loans`
  - `*` → NotFoundPage
- `index.css` berisi `@import "tailwindcss";` dan tema warna `primary`.

## Langkah 12–13 – Registrasi & Login
- Registrasi berhasil (201) mengarahkan ke `/login` dengan pesan sukses. Error 409/422 ditampilkan di form.
- Login berhasil memanggil `login(token, user)`, lalu mengarahkan ke halaman asal.

## Langkah 14–15 – Daftar & Detail Buku
- `BooksPage` mengambil `GET /books` tanpa token dan menyediakan pencarian judul/penulis. Tombol **+ Tambah Buku** hanya muncul jika `token` ada.
- `BookDetailPage` menampilkan detail. Tombol **Ubah**, **Hapus**, dan form **Pinjam Buku** hanya muncul setelah login. Buku yang tidak ada (404) menampilkan pesan dari Laravel.

## Langkah 16 – Form Buku + Upload Sampul
- Input file `accept=".jpg,.jpeg,.png"`.
- Pengecekan di frontend: tipe file harus jpeg/png dan ukuran ≤ 2 MB. Jika tidak sesuai, muncul pesan error dan file ditolak.
- Pratinjau sampul memakai `URL.createObjectURL(file)`. Pada mode ubah, sampul lama ditampilkan dari `/books/{id}/cover`.
- Data dikirim sebagai `FormData`. Mode ubah menambahkan `_method=PATCH` dan tetap memakai `method: "POST"`.

## Langkah 15–16 – Peminjaman
- Di detail buku, form **Pinjam Buku** mengirim `POST /loans`.
- `LoansPage` (protected) menampilkan tabel peminjaman milik pengguna:
  - **Dikembalikan** → `PATCH /loans/{id}` `{status: "Dikembalikan"}`
  - **Hapus** → `DELETE /loans/{id}`
  - Error dari Laravel, misalnya 403, tampil di kotak merah di atas tabel.

## Langkah 17 – Jalankan & uji
```bash
npm run dev
```
Buka `http://localhost:5173` dan **DevTools → Network**. Siapkan dua akun: **Budi** dan **Andi**.

| No | Pengujian | Cara | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Registrasi | Daftar akun baru | 201, diarahkan ke login |
| 2 | Email sama (409) | Daftar lagi dengan email yang sama | "Email sudah terdaftar" |
| 3 | Login gagal (401) | Password salah | Pesan error di form login |
| 4 | Login benar | Login Budi | Navbar menampilkan "Halo, Budi" |
| 5 | Tetap login | Tekan F5 | `GET /auth/me` 200, masih login |
| 6 | Protected route | Logout, buka `/loans` | Dialihkan ke `/login` |
| 7 | Tamu lihat buku | Buka katalog & detail tanpa login | Tampil, tanpa tombol tambah/ubah/hapus |
| 8 | Validasi 422 | Judul diisi spasi saja / tahun kosong | Pesan validasi Laravel |
| 9 | Upload sampul berhasil | File .png < 2 MB | Pratinjau muncul, sampul tampil di detail |
| 10 | Sampul terlalu besar | File > 2 MB | "Ukuran sampul maksimal 2 MB." |
| 11 | Format salah | Pilih "All files" lalu file .gif/.pdf | "Format sampul harus jpg, jpeg, atau png." |
| 12 | Ubah buku | Ganti judul/sampul | `POST /books/{id}` + `_method=PATCH` 200 |
| 13 | Hapus buku | Klik Hapus Buku | `DELETE /books/{id}` 200 |
| 14 | Pinjam buku | Form pinjam di detail | 201, muncul di Peminjaman Saya |
| 15 | Kembalikan | Klik Dikembalikan | Status berubah menjadi "Dikembalikan" |
| 16 | Hapus peminjaman | Klik Hapus | Baris hilang |
| 17 | Hak akses (403) | Lihat cara di bawah | Pesan 403 dari Laravel tampil |
| 18 | 404 | Buka `/books/99999` | Pesan "tidak ditemukan" dari Laravel |
| 19 | Logout | Klik Logout | `POST /auth/logout` 200, kembali sebagai tamu |
| 20 | Server mati | Hentikan `php artisan serve` (Ctrl+C) atau klik Stop di Laragon, lalu reload | "Tidak dapat terhubung ke server…" |

**Cara menguji 403 lewat antarmuka:**
1. Login sebagai Budi, pinjam sebuah buku, lalu buka **Peminjaman Saya** di **Tab A**.
2. Buka **Tab B**, logout, lalu login sebagai **Andi**. Token di localStorage sekarang milik Andi.
3. Kembali ke **Tab A** (jangan reload) dan klik **Dikembalikan** atau **Hapus** pada peminjaman Budi.
4. Request terkirim dengan token Andi, sehingga Laravel membalas **403** dan pesannya tampil di halaman.

> Agar tombol 10 dan 11 bisa menampilkan pesan 422 dari Laravel, Anda bisa menghapus sementara pengecekan di `handleCoverChange`. Validasi Form Request Laravel (`mimes:jpg,jpeg,png|max:2048`) akan menolak file tersebut. Screenshot keduanya juga boleh.

## Langkah 18 – Build akhir
```bash
npm run build
npm run preview
```

## Pengumpulan
Unggah ke GitHub **tanpa** `node_modules`, `dist`, dan `.env` (sudah ada di `.gitignore`). Sertakan `.env.example`.
