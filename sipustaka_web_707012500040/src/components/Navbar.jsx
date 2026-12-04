import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { btnPrimary } from "./ui";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const navLink = ({ isActive }) =>
    `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
      isActive ? "text-primary-700 bg-primary-50" : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 shadow-xs">
        <div className="flex flex-wrap justify-between items-center gap-3 mx-auto max-w-screen-xl">
          <Link to="/" className="flex items-center gap-2">
            <svg className="w-8 h-8 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
            <span className="text-2xl font-bold tracking-tight text-gray-900">
              Si<span className="text-primary-600">Pustaka</span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            <NavLink to="/" end className={navLink}>
              Katalog Buku
            </NavLink>

            {token ? (
              <>
                <NavLink to="/loans" className={navLink}>
                  Peminjaman Saya
                </NavLink>
                <Link to="/books/new" className={btnPrimary}>
                  + Tambah Buku
                </Link>
                {user?.name && (
                  <span className="hidden md:inline text-sm text-gray-600 ml-1">
                    Halo, <span className="font-semibold text-gray-900">{user.name}</span>
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-medium rounded-lg text-sm px-3 py-2 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLink}>
                  Log in
                </NavLink>
                <Link to="/register" className={btnPrimary}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
