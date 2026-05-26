import type { FC } from "react";
import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import { I18nProvider, useI18n } from "../lib/i18n";
import { ErrorBoundary } from "./common";
import { Toaster } from "react-hot-toast";

const LayoutContent: FC = () => {
  const { t, locale } = useI18n();

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 bg-white text-sm p-2 rounded-md shadow">Skip to content</a>
      <Header />

      <main id="main-content" role="main" className="flex-grow" data-locale={locale}>
        <div key={locale}>
          <ErrorBoundary>
            <div className="motion-safe-fade-in">
              <Outlet />
            </div>
          </ErrorBoundary>
        </div>
      </main>

      <Footer />

      <Toaster position="top-right" />
    </div>
  );
};

const Layout: FC = () => {
  return (
    <I18nProvider>
      <LayoutContent />
    </I18nProvider>
  );
};

export default Layout;