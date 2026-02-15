import type { FC } from "react";
import { Link, useNavigate } from "react-router";
import { useEffect, useState } from "react";

const Header: FC = () => {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#1e2327] border-b border-gray-100 dark:border-gray-800 shadow-sm">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="size-10 flex items-center justify-center bg-primary/10 rounded-lg text-primary">
              <span className="material-symbols-outlined text-[28px]">
                account_balance
              </span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
                Grievance Flow
              </h1>
              <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                Municipal Portal
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-gray-600 hover:text-primary dark:text-gray-300">
              Home
            </Link>
            <Link to="/departments" className="text-sm font-medium text-gray-600 hover:text-primary dark:text-gray-300">
              Departments
            </Link>
            <Link to="/faq" className="text-sm font-medium text-gray-600 hover:text-primary dark:text-gray-300">
              FAQ
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">

            {/* Language */}
            <button
              type="button"
              className="flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">
                language
              </span>
              <span className="hidden sm:inline">EN</span>
            </button>

            {/* Conditional Login / User */}
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-sm font-semibold text-gray-700 dark:text-white">
                  <span className="material-symbols-outlined text-[20px]">
                    account_circle
                  </span>
                  {user.username}
                </div>

                <button
                  onClick={handleLogout}
                  className="text-sm px-3 py-1 rounded-md bg-red-500 text-white hover:bg-red-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold px-4 h-10 rounded-lg shadow-sm bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
              >
                <span className="material-symbols-outlined text-[20px]">
                  login
                </span>
                <span className="sm:inline">Login</span>
              </Link>
            )}

          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
