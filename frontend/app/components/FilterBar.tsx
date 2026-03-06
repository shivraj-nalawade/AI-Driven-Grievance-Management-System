import React from "react";
import { useI18n } from "../lib/i18n";

interface FilterBarProps {
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (date: string) => void;
  onDateToChange: (date: string) => void;
  onExport: () => void;
  loading?: boolean;
}

const FilterBar: React.FC<FilterBarProps> = ({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onExport,
  loading = false,
}) => {
  const { t } = useI18n();
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex flex-wrap gap-4 items-center justify-between">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">{t("common.from")}:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">{t("common.to")}:</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={() => {
            onDateFromChange("");
            onDateToChange("");
          }}
          className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
        >
          {t("common.clear")}
        </button>
      </div>

      <button
        onClick={onExport}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors"
      >
        <span className="material-symbols-outlined text-lg">download</span>
        {t("common.exportCsv")}
      </button>
    </div>
  );
};

export default FilterBar;
