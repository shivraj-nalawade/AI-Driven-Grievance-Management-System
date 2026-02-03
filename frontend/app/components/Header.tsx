import type { FC } from "react";
import { Link } from "react-router";

const Header: FC = () => {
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
            <Link
              to="/"
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors dark:text-gray-300"
            >
              Home
            </Link>
            <Link
              to="/admin"
              className="px-3 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-md hover:from-blue-700 hover:to-blue-800 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">
                admin_panel_settings
              </span>
              Admin Control Center
            </Link>
            <Link
              to="/department-management"
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors dark:text-gray-300"
            >
              Departments
            </Link>
            <Link
              to="/user-management"
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors dark:text-gray-300"
            >
              Users
            </Link>
            <Link
              to="/faq"
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors dark:text-gray-300"
            >
              FAQ
            </Link>
            <Link
              to="/officer"
              className="text-sm font-medium text-gray-600 hover:text-primary transition-colors dark:text-gray-300"
            >
              Officer
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-3 h-10 w-64 transition-all focus-within:ring-2 focus-within:ring-primary/20">
              <span className="material-symbols-outlined text-gray-500 text-[20px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search services..."
                className="bg-transparent border-none focus:ring-0 text-sm w-full text-gray-800 dark:text-white placeholder:text-gray-500"
              />
            </div>

            <button
              type="button"
              className="flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">
                language
              </span>
              <span className="hidden sm:inline">EN</span>
            </button>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold px-4 h-10 rounded-lg transition-all duration-150 shadow-sm bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
            >
              <span className="material-symbols-outlined text-[20px]">login</span>
              <span className="sm:inline">Login</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
