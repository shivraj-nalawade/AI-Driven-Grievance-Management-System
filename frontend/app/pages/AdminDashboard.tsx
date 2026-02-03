import React, { useMemo, useState } from "react";
import StatsCard from "../components/StatsCard";
import ChartComponent from "../components/ChartComponent";
import FilterBar from "../components/FilterBar";
import { useQuery } from "urql";
import { GRIEVANCES_QUERY } from "../lib/queries";

interface Grievance {
  id: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [{ data, fetching }] = useQuery({
    query: GRIEVANCES_QUERY,
    variables: { limit: 10000, offset: 0 },
  });

  const grievances: Grievance[] = data?.grievances ?? [];

  // Filter by date range
  const filteredGrievances = useMemo(() => {
    return grievances.filter((g) => {
      if (dateFrom && new Date(g.createdAt) < new Date(dateFrom)) return false;
      if (dateTo && new Date(g.createdAt) > new Date(dateTo)) return false;
      return true;
    });
  }, [grievances, dateFrom, dateTo]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = filteredGrievances.length;
    const open = filteredGrievances.filter((g) => g.status === "open").length;
    const inProgress = filteredGrievances.filter(
      (g) => g.status === "in_progress"
    ).length;
    const resolved = filteredGrievances.filter(
      (g) => g.status === "resolved"
    ).length;

    return { total, open, inProgress, resolved };
  }, [filteredGrievances]);

  // Status distribution data
  const statusChart = [
    { label: "Open", value: stats.open },
    { label: "In Progress", value: stats.inProgress },
    { label: "Resolved", value: stats.resolved },
  ];

  // Monthly trend (mock data - would be from backend)
  const monthlyTrend = [
    { label: "Jan", value: 45 },
    { label: "Feb", value: 52 },
    { label: "Mar", value: 48 },
    { label: "Apr", value: 61 },
    { label: "May", value: 55 },
    { label: "Jun", value: stats.total },
  ];

  const handleExport = () => {
    const headers = [
      "ID",
      "Status",
      "Created At",
    ];
    const rows = filteredGrievances.map((g) => [
      g.id,
      g.status,
      new Date(g.createdAt).toLocaleDateString(),
    ]);

    const csv =
      [headers, ...rows].map((row) => row.join(",")).join("\n") +
      "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grievances-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Monitor grievance management system performance
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <FilterBar
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onExport={handleExport}
            loading={fetching}
          />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Grievances"
            value={stats.total}
            icon="description"
            bgColor="bg-blue-50"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Open"
            value={stats.open}
            icon="flag"
            bgColor="bg-red-50"
            trend={{ value: 5, isPositive: false }}
          />
          <StatsCard
            title="In Progress"
            value={stats.inProgress}
            icon="schedule"
            bgColor="bg-yellow-50"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard
            title="Resolved"
            value={stats.resolved}
            icon="check_circle"
            bgColor="bg-green-50"
            trend={{ value: 15, isPositive: true }}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartComponent
            title="Status Distribution"
            data={statusChart}
            type="bar"
          />
          <ChartComponent
            title="Monthly Trend"
            data={monthlyTrend}
            type="line"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
