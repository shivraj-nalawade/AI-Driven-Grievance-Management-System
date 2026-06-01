import type { FC } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useI18n } from "../lib/i18n";

const Header: FC = () => {
  const { t, locale, setLocale } = useI18n();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showLangToast, setShowLangToast] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // 👈 Track auth session status
  const prevLocaleRef = useRef(locale);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  const navItems = [
    { to: "/", label: t("nav.home") },
    { to: "/admin", label: t("nav.admin"), isPrimary: true },
    { to: "/department-management", label: t("nav.departments") },
    { to: "/user-management", label: t("nav.users") },
    { to: "/faq", label: t("nav.faq") },
    { to: "/officer", label: t("nav.officer") },
  ];

  // 🌟 Check for active token on load and hook listener for local storage changes
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };
    
    checkAuthStatus();
    window.addEventListener("storage", checkAuthStatus);
    return () => window.removeEventListener("storage", checkAuthStatus);
  }, [location.pathname]); // Re-evaluates state dynamically on route navigation sweeps

  // Clear session variables and redirect home on logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("user_role");
    setIsLoggedIn(false);
    window.location.href = "/"; // Absolute routing refresh re-mounts application state cleanly
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (prevLocaleRef.current !== locale) {
      setShowLangToast(true);
      const timeoutId = window.setTimeout(() => setShowLangToast(false), 1600);
      prevLocaleRef.current = locale;
      return () => window.clearTimeout(timeoutId);
    }
    prevLocaleRef.current = locale;
  }, [locale]);

  useEffect(() => {
    if (!isMobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const focusable = mobileMenuRef.current?.querySelector<HTMLElement>(
      "button, a[href], select, textarea, input, [tabindex]:not([tabindex='-1'])",
    );
    focusable?.focus();

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#1e2327] border-b border-gray-100 dark:border-gray-800 shadow-sm">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 touch-manipulation" aria-label={t("nav.home")}>
            <div className="size-10 flex items-center justify-center bg-primary/10 rounded-lg text-primary">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                account_balance
              </span>
            </div>
            <div aria-hidden>
              <div className="text-xl font-bold tracking-tight text-gray-900 dark:text-white leading-none">
                {t("app.name")}
              </div>
              <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                {t("app.tagline")}
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6" aria-label={t("nav.menu")}>
            {navItems.map((item) =>
              item.isPrimary ? (
                <Link
                  key={item.to}
                  to={item.to}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-md hover:from-blue-700 hover:to-blue-800 transition-all flex items-center gap-2 focus-visible-ring touch-manipulation"
                  aria-current={isActive(item.to) ? "page" : undefined}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium transition-colors dark:text-gray-300 focus-visible-ring touch-manipulation ${
                    isActive(item.to)
                      ? "text-primary"
                      : "text-gray-600 hover:text-primary"
                  }`}
                  aria-current={isActive(item.to) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          {/* Actions Bar Container */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-3 h-10 w-64 transition-all focus-within:ring-2 focus-within:ring-primary/20">
              <span className="material-symbols-outlined text-gray-500 text-[20px]" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                placeholder={t("nav.search")}
                aria-label={t("nav.search")}
                className="bg-transparent border-none focus:ring-0 text-sm w-full text-gray-800 dark:text-white placeholder:text-gray-500"
              />
            </div>

            <label className="sr-only" htmlFor="language-select">
              {t("nav.language")}
            </label>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-gray-500" aria-hidden="true">
                language
              </span>
              <select
                id="language-select"
                value={locale}
                onChange={(event) => {
                  const nextLocale = event.target.value === "hi" ? "hi" : "en";
                  setLocale(nextLocale);
                }}
                className="h-9 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-200 px-2 focus-visible-ring"
              >
                <option value="en">{t("lang.english")}</option>
                <option value="hi">{t("lang.hindi")}</option>
              </select>
            </div>

            {/* 🌟 DYNAMIC CONTAINER: Shifts context natively on session updates */}
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 text-sm font-semibold px-4 h-10 rounded-lg transition-all duration-150 shadow-sm bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white focus-visible-ring touch-manipulation"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">logout</span>
                <span className="sm:inline">Logout</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold px-4 h-10 rounded-lg transition-all duration-150 shadow-sm bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white focus-visible-ring touch-manipulation"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">login</span>
                <span className="sm:inline">{t("nav.login")}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden inline-flex items-center justify-center size-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 focus-visible-ring touch-manipulation"
              aria-label={t("nav.openMenu")}
              aria-controls="mobile-menu"
              aria-expanded={isMobileOpen}
            >
              <span className="material-symbols-outlined" aria-hidden="true">menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay Dialog Component */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIsMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
            ref={mobileMenuRef}
            className="absolute right-0 top-0 h-full w-80 bg-white dark:bg-[#1e2327] shadow-2xl border-l border-gray-200 dark:border-gray-700 flex flex-col animate-fade-in"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                {t("nav.menu")}
              </span>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="size-9 inline-flex items-center justify-center rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible-ring"
                aria-label={t("nav.closeMenu")}
              >
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>

            <nav className="flex flex-col px-5 py-4 gap-2" aria-label={t("nav.menu")}>
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsMobileOpen(false)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors focus-visible-ring ${
                    isActive(item.to)
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                  aria-current={isActive(item.to) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto px-5 py-5 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold focus-visible-ring ${
                    locale === "en"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {t("lang.english")}
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("hi")}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold focus-visible-ring ${
                    locale === "hi"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {t("lang.hindi")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLangToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-6 z-[60] rounded-lg bg-slate-900 text-white text-sm font-semibold px-4 py-2 shadow-lg"
        >
          {t("lang.changed", {
            language: locale === "hi" ? t("lang.hindi") : t("lang.english"),
          })}
        </div>
      )}
    </header>
  );
};

export default Header;