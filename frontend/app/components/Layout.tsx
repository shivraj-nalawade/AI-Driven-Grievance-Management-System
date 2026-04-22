import type { FC } from "react";
import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import { I18nProvider, useI18n } from "../lib/i18n";
import { Toaster } from "react-hot-toast";

const LayoutContent: FC = () => {
  const { t, locale } = useI18n();

  return (
    <div className="bg-background-light dark:bg-background-dark text-[#111718] dark:text-white overflow-x-hidden min-h-screen flex flex-col font-body">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus-visible-ring fixed top-3 left-3 z-[60] bg-white text-slate-900 px-4 py-2 rounded-md shadow"
      >
        {t("nav.skip")}
      </a>

      <Header />

      <main id="main-content" className="flex-grow" data-locale={locale}>
        <div key={locale}>
          <Outlet />
        </div>
      </main>

      <Footer />
    </div>
  );
};

const Layout: FC = () => {
  return (
    <I18nProvider>
      <>
        <LayoutContent />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "10px",
              background: "#0f172a",
              color: "#fff",
            },
          }}
        />
      </>
    </I18nProvider>
  );
};

export default Layout;