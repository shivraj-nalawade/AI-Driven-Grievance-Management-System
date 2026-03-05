import { Link } from "react-router";
import type { FC } from "react";
import { useI18n } from "../lib/i18n";

const NotFound: FC = () => {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <h1 className="text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800 mb-4">
            404
          </h1>
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full mx-auto mb-6">
            <span className="material-symbols-outlined text-4xl text-blue-600 dark:text-blue-400" aria-hidden="true">
              search_off
            </span>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          {t("notFound.title")}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
          {t("notFound.message")}
        </p>

        <div className="space-y-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 focus-visible-ring"
          >
            <span className="material-symbols-outlined mr-2" aria-hidden="true">home</span>
            {t("notFound.backHome")}
          </Link>

          <Link
            to="/departments"
            className="inline-flex items-center justify-center w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold py-3 rounded-lg transition-all duration-200 focus-visible-ring"
          >
            <span className="material-symbols-outlined mr-2" aria-hidden="true">
              apartment
            </span>
            {t("notFound.viewDepartments")}
          </Link>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-300 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("notFound.help")} <a href="/faq" className="text-blue-600 dark:text-blue-400 hover:underline">{t("notFound.faq")}</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
