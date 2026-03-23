import type { FC } from "react";
import { useState } from "react";
import { Link } from "react-router";
import { useI18n } from "../lib/i18n";

const Login: FC = () => {
  const { t } = useI18n();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // temporary login logic
    setTimeout(() => {
      setLoading(false);
      setError(null);
    }, 1000);
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#1e2327] rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">

        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center size-12 bg-primary/10 rounded-full text-primary mb-4 hover:bg-primary/20 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">home</span>
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t("login.title")}
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            {t("login.subtitle")}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="email"
            placeholder={t("login.email")}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          <input
            type="password"
            placeholder={t("login.password")}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg mt-6 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("login.signIn")}
          </button>

        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
          >
            {t("nav.home")}
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;