import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
<<<<<<< HEAD

import { Provider } from "urql";
import { useMemo } from "react";
import { getUrqlClient } from "./lib/urqlClient";

import type { Route } from "./+types/root";
=======
import { useEffect, useState } from "react";
import { Provider } from "urql";

import type { Route } from "./+types/root";
import { I18nProvider, useI18n } from "./lib/i18n";
import { urqlClient } from "./lib/urqlClient";
>>>>>>> main
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href:
      "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  {
    rel: "stylesheet",
    href:
      "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
<<<<<<< HEAD
  const client = useMemo(() => {
    if (typeof window === "undefined") return null;
    return getUrqlClient();
  }, []);

  if (!client) return <Outlet />;

=======
>>>>>>> main
  return (
    <Provider value={urqlClient}>
      <I18nProvider>
        <RuntimeErrorBanner />
        <Outlet />
      </I18nProvider>
    </Provider>
  );
}

<<<<<<< HEAD

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
=======
function RuntimeErrorBanner() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handleError = (event: ErrorEvent) => {
      const nextMessage = event.error?.message || event.message || "Unknown error";
      setMessage(nextMessage);
    };
    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason instanceof Error ? event.reason.message : String(event.reason);
      setMessage(reason || "Unhandled rejection");
    };
    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);
    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  if (!import.meta.env.DEV || !message) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[70] rounded-lg bg-red-600 text-white text-sm font-semibold px-4 py-3 shadow-lg">
      Runtime error: {message}
    </div>
  );
}

function ErrorBoundaryContent({ error }: Route.ErrorBoundaryProps) {
  const { t } = useI18n();
  let message = t("error.label");
  let details = t("error.fallbackMessage");
>>>>>>> main
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : t("error.label");
    details =
      error.status === 404
        ? t("notFound.message")
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl border border-slate-200 dark:border-slate-800 p-8 md:p-10 animate-fade-in">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-12 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 flex items-center justify-center">
            <span className="material-symbols-outlined" aria-hidden="true">
              error
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{message}</p>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
              {t("error.title")}
            </h1>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-300 mb-6">{t("error.subtitle")}</p>
        <p className="text-slate-600 dark:text-slate-300 mb-6">{details}</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all focus-visible-ring"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              home
            </span>
            {t("error.backHome")}
          </a>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold transition-all focus-visible-ring"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              refresh
            </span>
            {t("error.tryAgain")}
          </button>
        </div>

        {stack && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-semibold text-slate-500 dark:text-slate-400">
              {t("error.details")}
            </summary>
            <pre className="w-full p-4 mt-3 overflow-x-auto text-xs bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <code>{stack}</code>
            </pre>
          </details>
        )}
      </div>
    </main>
  );
}

export function ErrorBoundary(props: Route.ErrorBoundaryProps) {
  return (
    <I18nProvider>
      <ErrorBoundaryContent {...props} />
    </I18nProvider>
  );
}
