import React, { useEffect, useMemo, useState } from "react";
import Filters from "../components/Filters";
import ComplaintList from "../components/ComplaintList";
import Pagination from "../components/Pagination";
import { useQuery } from "urql";
import { GRIEVANCES_QUERY } from "../lib/queries";
import { useI18n } from "../lib/i18n";

type Complaint = {
  id: string;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  category?: string;
  createdAt: string; // ISO
};

const PAGE_SIZE = 10;

const OfficerDashboard: React.FC = () => {
  const { t } = useI18n();
  const [page, setPage] = useState(1);

  const [{ data, fetching, error }] = useQuery({
    query: GRIEVANCES_QUERY,
    variables: { limit: 1000, offset: 0 },
  });

  const loading = fetching;

  // filters
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  const grievances: Complaint[] = data?.grievances ?? [];

  const filtered = useMemo(() => {
    if (!grievances) return [];
    return grievances
      .filter((c) => (statusFilter ? c.status === statusFilter : true))
      .filter((c) => (categoryFilter ? c.category === categoryFilter : true))
      .filter((c) => {
        if (dateFrom) {
          return new Date(c.createdAt) >= new Date(dateFrom);
        }
        return true;
      })
      .filter((c) => {
        if (dateTo) {
          return new Date(c.createdAt) <= new Date(dateTo);
        }
        return true;
      })
      .filter((c) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
          (c.title || "").toLowerCase().includes(s) ||
          (c.description || "").toLowerCase().includes(s) ||
          (c.id || "").includes(s)
        );
      });
  }, [grievances, statusFilter, categoryFilter, dateFrom, dateTo, search]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    grievances.forEach((g) => {
      if (g.category) set.add(g.category);
    });
    return Array.from(set);
  }, [grievances]);

  // pagination slice
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);

  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{t("officerDashboard.title")}</h1>
        <div className="text-sm text-gray-600">{t("officerDashboard.totalComplaints")}: <strong>{data?.grievances ? data.grievances.length : "..."}</strong></div>
      </div>

      <Filters
        status={statusFilter}
        onStatusChange={setStatusFilter}
        category={categoryFilter}
        onCategoryChange={setCategoryFilter}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        search={search}
        onSearchChange={(s) => {
          setSearch(s);
          setPage(1);
        }}
        categories={categories}
      />

      <div className="mt-4">
        <ComplaintList
          data={pageData}
          loading={loading}
          empty={!!data && filtered.length === 0}
        />
      </div>

      <div className="mt-6">
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={(p) => setPage(p)}
        />
      </div>

      {error && <div className="text-red-600 mt-4">{(error as any)?.message || String(error)}</div>}
    </div>
  );
};

export default OfficerDashboard;
