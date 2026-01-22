import type { FC } from "react";
import { Link } from "react-router-dom";

interface DepartmentService {
  title: string;
  icon: string;
  desc: string;
}

const Home: FC = () => {
  const services: DepartmentService[] = [
    {
      title: "Water Supply",
      icon: "water_drop",
      desc: "Report leakage, low pressure, contamination, or billing issues."
    },
    {
      title: "Roads & Transport",
      icon: "add_road",
      desc: "Potholes, damaged signage, street light repair, and encroachments."
    },
    {
      title: "Sanitation & Waste",
      icon: "delete",
      desc: "Garbage collection, dead animal removal, clogged drains, public toilets."
    },
    {
      title: "Electricity",
      icon: "bolt",
      desc: "Power outages, faulty meters, dangerous wiring, voltage fluctuations."
    },
    {
      title: "Property Tax",
      icon: "domain",
      desc: "Assessment errors, payment issues, mutation requests, receipts."
    },
    {
      title: "Health Services",
      icon: "medical_services",
      desc: "Hospital complaints, birth/death certificates, immunization queries."
    },
    {
      title: "Police & Security",
      icon: "local_police",
      desc: "Neighborhood watch, noise complaints, traffic violations, public safety."
    },
    {
      title: "Civic Permits",
      icon: "description",
      desc: "Building plan approvals, trade licenses, event permissions."
    }
  ];

  return (
    <>
      {/* Ticker Section */}
      <div className="bg-blue-900 dark:bg-blue-950 text-white overflow-hidden py-2 relative flex items-center z-40">
        <div className="absolute left-0 top-0 bottom-0 bg-blue-900 z-10 px-4 md:pl-8 md:pr-4 flex items-center font-bold text-xs uppercase tracking-wider shadow-[4px_0_12px_rgba(0,0,0,0.2)]">
          <span className="material-symbols-outlined text-yellow-400 text-sm mr-2 animate-pulse">
            notifications_active
          </span>
          Updates
        </div>
        <div className="whitespace-nowrap animate-ticker pl-[120px] w-full flex gap-12 text-sm font-medium">
          <span>📢 System maintenance scheduled for Saturday 10 PM - 2 AM.</span>
          <span>📢 Property Tax filing deadline extended to March 31st.</span>
          <span>📢 Water supply disruption in Sector 7 due to repairs.</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-white dark:bg-[#17191c] pt-12 pb-16 md:pt-16 md:pb-20 border-b border-gray-100 dark:border-gray-800">
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(#11b4d4 1px, transparent 1px)",
            backgroundSize: "24px 24px"
          }}
        />

        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="flex flex-col gap-6 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-wider rounded-full w-fit border border-blue-100 dark:border-blue-800">
                <span className="size-2 rounded-full bg-blue-500 animate-pulse" />
                Live Citizen Services
              </div>

              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.15]">
                Citizen Grievance{" "}
                <span className="text-primary block sm:inline">
                  Redressal Portal
                </span>
              </h1>

              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-lg leading-relaxed">
                Efficient, Transparent, and Accountable Public Service. Report
                issues directly and track real-time progress.
              </p>

              <div className="flex flex-wrap gap-4 mt-2">
                <Link
                  to="/lodge"
                  className="flex items-center justify-center gap-3 bg-primary hover:bg-primary-dark text-white h-14 px-8 rounded-xl font-bold transition-all shadow-lg shadow-primary/25 hover:-translate-y-0.5"
                >
                  <span className="material-symbols-outlined">
                    edit_square
                  </span>
                  Lodge New Grievance
                </Link>

                <button
                  type="button"
                  className="flex items-center justify-center gap-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-primary text-gray-700 dark:text-white h-14 px-8 rounded-xl font-bold transition-all"
                >
                  <span className="material-symbols-outlined">
                    track_changes
                  </span>
                  Track Your Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-white dark:bg-background-dark">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((item) => (
              <div
                key={item.title}
                className="group bg-surface-light dark:bg-[#23272b] rounded-xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="size-14 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-[28px]">
                      {item.icon}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary">
                    arrow_outward
                  </span>
                </div>

                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
