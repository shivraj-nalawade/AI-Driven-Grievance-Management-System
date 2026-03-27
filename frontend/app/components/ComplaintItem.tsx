import React from "react";
import { useI18n } from "../lib/i18n";
import { useNavigate } from "react-router";

type Complaint = {
  id: string;
  title: string;
  description: string;
  status: string;
  category?: string;
  createdAt: string;
};

const statusColor = (s: string) => {
  switch (s) {
    case "open":
      return "bg-red-100 text-red-700";
    case "in_progress":
      return "bg-yellow-100 text-yellow-800";
    case "resolved":
      return "bg-green-100 text-green-800";
    case "closed":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const ComplaintItem: React.FC<{ complaint: Complaint }> = ({ complaint }) => {
  const { t } = useI18n();
  const navigate = useNavigate(); // 2. Initialize Navigate

  const statusLabel =
    complaint.status === "open"
      ? t("complaint.status.open")
      : complaint.status === "in_progress"
        ? t("complaint.status.in_progress")
        : complaint.status === "resolved"
          ? t("complaint.status.resolved")
          : complaint.status === "closed"
            ? t("complaint.status.closed")
            : complaint.status;

  return (
    <div className="p-4 border-b last:border-b-0 flex items-start gap-4">
      <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/10">
        <span className="material-symbols-outlined text-blue-600">report_problem</span>
      </div>

      <div className="flex-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-gray-500">{t("complaint.idLabel")}: <span className="font-medium text-gray-700">{complaint.id}</span></div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{complaint.title}</h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{complaint.description}</div>
          </div>

          <div className="text-right">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColor(complaint.status)}`}>
              {statusLabel}
            </div>
            <div className="text-xs text-gray-500 mt-2">{new Date(complaint.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          {/* 3. Add the onClick handler to the View button */}
          <button 
            onClick={() => navigate(`/officer/grievance/${complaint.id}`)}
            className="text-sm px-3 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
          >
            {t("complaint.view")}
          </button>
          
          <button className="text-sm px-3 py-1 rounded bg-gray-50 dark:bg-gray-800 text-gray-700 hover:bg-gray-100 transition-colors">
            {t("complaint.assign")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComplaintItem;