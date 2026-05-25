import React, { useMemo, useState } from "react";
import StatsCard from "../components/StatsCard";
import ChartComponent from "../components/ChartComponent";
import FilterBar from "../components/FilterBar";
import { useQuery } from "urql";
// import { GET_GRIEVANCES } from "../lib/queries";
import { GET_DASHBOARD_STATS } from "../lib/queriesNew";
import { useI18n } from "../lib/i18n";

interface Grievance {
  id: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const { t } = useI18n();
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  // const [{ data, fetching }] = useQuery({
  //   query:  GET_DASHBOARD_STATS ,
  //   variables: { limit: 10000, offset: 0 },
  // });
  // 1. Tell React to only create this object ONCE
  const queryVariables = useMemo(() => ({ limit: 10000, offset: 0 }), []);

  // 2. Fetch the data and tell urql to use the cache!
  const [{ data, fetching }] = useQuery({
    query: GET_DASHBOARD_STATS,
    variables: queryVariables,
    requestPolicy: 'cache-first', // <-- This kills the infinite loop!
  });
  
  // Access the new stats object from the backend
  const statsData = data?.adminDashboardStats;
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
  // REPLACE your old statusChart useMemo with this:
const statusChart = useMemo(() => [
  { label: t("adminDashboard.stats.open"), value: statsData?.pendingGrievances ?? 0 },
  { label: t("adminDashboard.stats.inProgress"), value: statsData?.inProgressGrievances ?? 0 },
  { label: t("adminDashboard.stats.resolved"), value: statsData?.resolvedGrievances ?? 0 },
], [statsData, t]);

// ADD a new memo for Department Breakdown (Optional but looks great)
const deptChart = useMemo(() => 
  statsData?.departmentBreakdown?.map((d: any) => ({
    label: d.name,
    value: d.totalCount
  })) ?? [], [statsData]);

  // Monthly trend (mock data - would be from backend)
  const monthlyTrend = [
    { label: t("adminDashboard.month.jan"), value: 45 },
    { label: t("adminDashboard.month.feb"), value: 52 },
    { label: t("adminDashboard.month.mar"), value: 48 },
    { label: t("adminDashboard.month.apr"), value: 61 },
    { label: t("adminDashboard.month.may"), value: 55 },
    { label: t("adminDashboard.month.jun"), value: stats.total },
  ];

  // Replace your entire handleExport function with this:
const handleExport = () => {
  // Directly trigger the Django file stream we created
  window.location.href = "http://127.0.0.1:8000/api/reports/download/";
};

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t("adminDashboard.title")}
          </h1>
          <p className="text-gray-600">
            {t("adminDashboard.subtitle")}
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

        {/* Stats Cards Section */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <StatsCard
    title={t("adminDashboard.stats.total")}
    value={statsData?.totalGrievances ?? 0}
    icon="description"
    bgColor="bg-blue-50"
    trend={{ value: 12, isPositive: true }}
  />
  
  {/* Add a NEW card for Avg Resolution Time */}
  <StatsCard
    title="Avg Resolution"
    value={`${statsData?.avgResolutionDays ?? 0} Days`}
    icon="speed"
    bgColor="bg-purple-50"
  />

  {/* Update Open and Resolved cards similarly using statsData.pendingGrievances, etc. */}
</div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartComponent
            title={t("adminDashboard.chart.statusDistribution")}
            data={statusChart}
            type="bar"
          />
          <ChartComponent
            title={t("adminDashboard.chart.monthlyTrend")}
            data={monthlyTrend}
            type="line"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
