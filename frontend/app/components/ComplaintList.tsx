import React from "react";
import ComplaintItem from "./ComplaintItem";
import { useI18n } from "../lib/i18n";

type Complaint = {
  id: string;
  title: string;
  description: string;
  status: string;
  category?: string;
  createdAt: string;
};

const LoadingRow = () => (
  <div className="animate-pulse flex space-x-4 p-4 border-b">
    <div className="rounded w-12 h-12 bg-gray-200 dark:bg-gray-700" />
    <div className="flex-1 space-y-2 py-1">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mt-2" />
    </div>
  </div>
);

const EmptyState = () => {
  const { t } = useI18n();
  return (
    <div className="p-8 text-center text-gray-600 dark:text-gray-400">
      <p className="text-lg">{t("complaint.emptyTitle")}</p>
      <p className="mt-2 text-sm">{t("complaint.emptySubtitle")}</p>
    </div>
  );
};

const ComplaintList: React.FC<{ data: Complaint[]; loading: boolean; empty: boolean }> = ({ data, loading, empty }) => {
  if (loading) {
    return (
      <div className="bg-white dark:bg-[#0b0d0f] rounded-lg border border-gray-100 dark:border-gray-800 shadow">
        {Array.from({ length: 4 }).map((_, i) => (
          <LoadingRow key={i} />
        ))}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="bg-white dark:bg-[#0b0d0f] rounded-lg border border-gray-100 dark:border-gray-800 shadow">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0b0d0f] rounded-lg border border-gray-100 dark:border-gray-800 shadow overflow-hidden">
      {data.map((c) => (
        <ComplaintItem key={c.id} complaint={c} />
      ))}
    </div>
  );
};

export default ComplaintList;
