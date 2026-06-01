import React, { useEffect, useMemo, useState } from "react";
import Filters from "../components/Filters";
import ComplaintList from "../components/ComplaintList";
import Pagination from "../components/Pagination";
import { useQuery, gql } from "urql";
import { useI18n } from "../lib/i18n";
import { useNavigate } from "react-router"; // 👈 Handled via your existing import block

// 1. DYNAMIC QUERY: Using the logged-in session
const GET_MY_GRIEVANCES = gql`
  query FetchMyGrievances($status: String) {
    myGrievances(status: $status, page: 1) {
      results {
        complaintId
        subject
        description
        status
        submittedAt
        category {
          name
        }
      }
      totalCount
    }
  }
`;

type Complaint = {
  id: string;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  category?: string;
  createdAt: string; 
};

const PAGE_SIZE = 10;

const OfficerDashboard: React.FC = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  // Filter States
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  // 🔐 NEW: Frontend Route Guard Check
  // Redirects unauthenticated users immediately if no session token is saved in memory
  useEffect(() => {
    const activeToken = localStorage.getItem("token");
    if (!activeToken) {
      navigate("/login");
    }
  }, [navigate]);

  // 🌟 NEW: Clean Session Tear Down Handler
  const handleLogout = () => {
    // Completely wipe out both active tokens found in your Local Storage context
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    
    // Clear any extra profile flags if yours has any configured
    localStorage.removeItem("user_role");
    
    // Force a absolute path wipe straight to login route
    window.location.href = "/login";
  };

  // ✅ NEW: Handle CSV Download
  const handleDownloadReport = () => {
    // 1. Grab your JWT token (so Django knows who you are)
    const token = localStorage.getItem("token"); 
    
    if (!token) {
      alert("Authentication token missing. Please log in again.");
      return;
    }

    // 2. Attach the token to the URL so the <a> tag sends it securely
    const exportUrl = `http://127.0.0.1:8000/api/reports/download/?token=${token}`;

    // 3. YOUR ORIGINAL "Hidden Anchor" method (Kept exactly as it is!)
    const link = document.createElement('a');
    link.href = exportUrl;
    
    // This tells the browser to download instead of navigate
    link.setAttribute('download', `Grievance_Report_${new Date().toLocaleDateString()}.csv`);
    
    // Ensure the browser sees this as a top-level request
    link.target = "_blank"; 

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. THE HOOK: Translating "Open" (UI) to "SUBMITTED" (Backend)
  const [{ data, fetching, error }] = useQuery({
    query: GET_MY_GRIEVANCES,
    variables: { 
      status: useMemo(() => {
        const s = statusFilter.toUpperCase();
        if (s === "ALL" || s === "") return null;
        if (s === "OPEN") return "SUBMITTED";
        return s;
      }, [statusFilter])
    },
  });

  // 3. DATA MAPPING: Converting Django strings to React UI strings
  const grievances: Complaint[] = useMemo(() => {
    const results = data?.myGrievances?.results; 
    if (!results) return [];
    
    return results.map((g: any) => {
      let uiStatus: Complaint["status"] = "open";
      const dbStatus = g.status.toUpperCase();
      if (dbStatus === "SUBMITTED") uiStatus = "open";
      if (dbStatus === "IN_PROGRESS" || dbStatus === "UNDER_REVIEW") uiStatus = "in_progress";
      if (dbStatus === "RESOLVED") uiStatus = "resolved";
      if (dbStatus === "CLOSED") uiStatus = "closed";

      return {
        id: g.complaintId,
        title: g.subject,
        description: g.description || "No description provided.",
        status: uiStatus,
        category: g.category?.name || "General",
        createdAt: g.submittedAt,
      };
    });
  }, [data]);

  // Frontend-side Filtering
  const filtered = useMemo(() => {
    if (!grievances) return [];
    return grievances
      .filter((c) => (categoryFilter ? c.category === categoryFilter : true))
      .filter((c) => (dateFrom ? new Date(c.createdAt) >= new Date(dateFrom) : true))
      .filter((c) => (dateTo ? new Date(c.createdAt) <= new Date(dateTo) : true))
      .filter((c) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
          (c.title || "").toLowerCase().includes(s) ||
          (c.description || "").toLowerCase().includes(s) ||
          (c.id || "").toLowerCase().includes(s)
        );
      });
  }, [grievances, categoryFilter, dateFrom, dateTo, search]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    grievances.forEach((g) => { if (g.category) set.add(g.category); });
    return Array.from(set);
  }, [grievances]);

  const total = data?.myGrievances?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  
  const pageData = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  return (
    <div className="container mx-auto p-6 text-slate-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Officer Dashboard</h1>
          <p className="text-sm text-slate-400">Track and manage department grievances</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Export CSV Button */}
          <button 
            onClick={handleDownloadReport}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20 active:scale-95 group"
          >
            <span className="material-symbols-outlined text-xl group-hover:rotate-12 transition-transform">
              file_download
            </span>
            Export CSV
          </button>

          {/* 🌟 NEW: Interactive Logout Action Button */}
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-400 hover:text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg active:scale-95 duration-300"
          >
            <span className="material-symbols-outlined text-xl">
              logout
            </span>
            Logout
          </button>

          <div className="text-sm text-slate-400 bg-slate-800/50 border border-slate-700 px-4 py-2.5 rounded-xl">
            Total complaints: <strong>{total}</strong>
          </div>
        </div>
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
        onSearchChange={(s) => { setSearch(s); setPage(1); }}
        categories={categories}
      />

      <div className="mt-6">
        <ComplaintList
          data={pageData}
          loading={fetching}
          empty={!fetching && filtered.length === 0}
        />
      </div>

      <div className="mt-8">
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-900/20 p-4 text-red-400 border border-red-900/50">
          <strong>Backend Error:</strong> {error.message}
        </div>
      )}
    </div>
  );
};

export default OfficerDashboard;