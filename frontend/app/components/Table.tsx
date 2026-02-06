import React from "react";
import { useI18n } from "../lib/i18n";

interface Column<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  actions?: {
    label: string;
    icon: string;
    onClick: (row: T) => void;
    variant?: "primary" | "danger" | "secondary";
  }[];
}

const Table = <T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  emptyMessage,
  onRowClick,
  actions = [],
}: TableProps<T>) => {
  const { t } = useI18n();
  const resolvedEmptyMessage = emptyMessage ?? t("common.noData");
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t("common.loading")}</div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{resolvedEmptyMessage}</div>
      </div>
    );
  }

  const getActionButtonColor = (variant?: string) => {
    switch (variant) {
      case "danger":
        return "text-red-600 hover:bg-red-50";
      case "secondary":
        return "text-gray-600 hover:bg-gray-100";
      default:
        return "text-blue-600 hover:bg-blue-50";
    }
  };

  return (
    <div className="overflow-x-auto bg-white rounded-lg border border-gray-100 shadow-sm">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${
                  column.className || ""
                }`}
              >
                {column.label}
              </th>
            ))}
            {actions.length > 0 && (
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                {t("common.actions")}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((column) => (
                <td
                  key={`${rowIndex}-${column.key}`}
                  className={`px-6 py-4 text-sm text-gray-900 ${column.className || ""}`}
                >
                  {column.render
                    ? column.render((row as any)[column.key], row)
                    : (row as any)[column.key]}
                </td>
              ))}
              {actions.length > 0 && (
                <td className="px-6 py-4 text-sm">
                  <div className="flex gap-2">
                    {actions.map((action, actionIndex) => (
                      <button
                        key={actionIndex}
                        onClick={(e) => {
                          e.stopPropagation();
                          action.onClick(row);
                        }}
                        className={`p-2 rounded-md transition-colors ${getActionButtonColor(
                          action.variant
                        )}`}
                        title={action.label}
                      >
                        <span className="material-symbols-outlined text-lg">
                          {action.icon}
                        </span>
                      </button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
