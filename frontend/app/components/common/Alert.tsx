import type { FC } from "react";

interface AlertProps {
  type?: "success" | "error" | "warning" | "info";
  title?: string;
  message: string;
  onClose?: () => void;
  closable?: boolean;
}

const alertStyles = {
  success: {
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    icon: "text-emerald-600 dark:text-emerald-400",
    text: "text-emerald-900 dark:text-emerald-100",
    title: "text-emerald-900 dark:text-emerald-100",
  },
  error: {
    bg: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-200 dark:border-red-800",
    icon: "text-red-600 dark:text-red-400",
    text: "text-red-900 dark:text-red-100",
    title: "text-red-900 dark:text-red-100",
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    icon: "text-amber-600 dark:text-amber-400",
    text: "text-amber-900 dark:text-amber-100",
    title: "text-amber-900 dark:text-amber-100",
  },
  info: {
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
    icon: "text-blue-600 dark:text-blue-400",
    text: "text-blue-900 dark:text-blue-100",
    title: "text-blue-900 dark:text-blue-100",
  },
};

const icons = {
  success: "✓",
  error: "✕",
  warning: "!",
  info: "ℹ",
};

const Alert: FC<AlertProps> = ({
  type = "info",
  title,
  message,
  onClose,
  closable = true,
}) => {
  const styles = alertStyles[type];

  return (
    <div
      className={`
        flex gap-4 px-4 py-4 rounded-lg border
        ${styles.bg} ${styles.border}
      `}
    >
      <div className={`flex-shrink-0 text-xl font-bold ${styles.icon}`}>
        {icons[type]}
      </div>
      <div className="flex-1">
        {title && (
          <h3 className={`font-semibold mb-1 ${styles.title}`}>{title}</h3>
        )}
        <p className={`text-sm ${styles.text}`}>{message}</p>
      </div>
      {closable && onClose && (
        <button
          onClick={onClose}
          className={`flex-shrink-0 ${styles.icon} hover:opacity-75 transition-opacity`}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export { Alert };
export type { AlertProps };
