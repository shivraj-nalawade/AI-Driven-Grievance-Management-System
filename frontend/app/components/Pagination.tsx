import React from "react";
import { useI18n } from "../lib/i18n";

const Pagination: React.FC<{ page: number; totalPages: number; onPageChange: (p: number) => void }> = ({ page, totalPages, onPageChange }) => {
  const { t } = useI18n();
  if (totalPages <= 1) return null;
  const pages = [] as number[];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        className="px-3 py-1 rounded bg-gray-100 dark:bg-gray-800"
        aria-label={t("common.previous")}
      >
        {t("common.previous")}
      </button>

      {start > 1 && (
        <button onClick={() => onPageChange(1)} className="px-3 py-1 rounded">
          1
        </button>
      )}

      {start > 2 && <span className="px-2">...</span>}

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-3 py-1 rounded ${p === page ? "bg-blue-600 text-white" : "bg-gray-100 dark:bg-gray-800"}`}
        >
          {p}
        </button>
      ))}

      {end < totalPages - 1 && <span className="px-2">...</span>}

      {end < totalPages && (
        <button onClick={() => onPageChange(totalPages)} className="px-3 py-1 rounded">
          {totalPages}
        </button>
      )}

      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        className="px-3 py-1 rounded bg-gray-100 dark:bg-gray-800"
        aria-label={t("common.next")}
      >
        {t("common.next")}
      </button>
    </div>
  );
};

export default Pagination;
