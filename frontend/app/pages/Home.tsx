import type { FC } from "react";
import { Link } from "react-router";
import { useI18n } from "../lib/i18n";
import { useQuery } from "urql";
import { GET_DASHBOARD_STATS } from "../lib/queriesNew";
import { GET_HOME_PAGE_DATA } from "../lib/queriesNew";
const Home: FC = () => {
  const { t } = useI18n();

  // 2. FETCH THE DATA
  // const [{ data }] = useQuery({
  //   query: GET_DASHBOARD_STATS,
  // });
  // const [{ data, fetching }] = useQuery({ query: GET_HOME_PAGE_DATA });
  const [{ data, fetching }] = useQuery({ 
    query: GET_HOME_PAGE_DATA,
    requestPolicy: 'cache-first', // <-- THIS IS THE FIX
  });

  const statsData = data?.adminDashboardStats;
  const departments = data?.departments ?? [];
  // 3. UPDATE THE STATS ARRAY TO USE statsData
  const stats = [
    { 
      label: t("home.stats.resolved"), 
      value: statsData?.resolvedGrievances ?? "14,500+", // Fallback to your old number if loading
      color: "text-gray-900" 
    },
    { 
      label: t("home.stats.active"), 
      value: statsData?.pendingGrievances ?? "320", 
      color: "text-gray-900" 
    },
    { 
      label: t("home.stats.satisfaction"), 
      value: statsData?.userSatisfaction ? `${statsData.userSatisfaction}%` : "94%", 
      color: "text-green-600" 
    },
  ];

  const services = [
    { title: t("home.service.water.title"), icon: "water_drop", desc: t("home.service.water.desc") },
    { title: t("home.service.roads.title"), icon: "add_road", desc: t("home.service.roads.desc") },
    { title: t("home.service.sanitation.title"), icon: "delete", desc: t("home.service.sanitation.desc") },
    { title: t("home.service.electricity.title"), icon: "bolt", desc: t("home.service.electricity.desc") },
    { title: t("home.service.tax.title"), icon: "domain", desc: t("home.service.tax.desc") },
    { title: t("home.service.health.title"), icon: "medical_services", desc: t("home.service.health.desc") },
    { title: t("home.service.police.title"), icon: "local_police", desc: t("home.service.police.desc") },
    { title: t("home.service.permits.title"), icon: "description", desc: t("home.service.permits.desc") },
  ];

  return (
    <>
      {/* Updates Ticker */}
      <div className="bg-blue-900 text-white overflow-hidden py-3 relative flex items-center" role="region" aria-label={t("home.updates")}>
        <style>{`
          @keyframes scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-100%); }
          }
          .ticker-content {
            animation: scroll 20s linear infinite;
            display: flex;
            gap: 4rem;
            white-space: nowrap;
          }
          .ticker-content:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="absolute left-0 top-0 bottom-0 bg-blue-900 z-10 px-4 flex items-center font-bold text-xs uppercase tracking-wider whitespace-nowrap">
          <span className="material-symbols-outlined text-yellow-300 text-sm mr-2" aria-hidden="true">notifications_active</span>
          {t("home.updates")}
        </div>
        <div className="w-full overflow-hidden ml-28 sm:ml-32" aria-live="polite">
          <div className="ticker-content">
            <span>{t("home.update1")}</span>
            <span>{t("home.update2")}</span>
            <span>{t("home.update3")}</span>
            <span>{t("home.update1")}</span>
            <span>{t("home.update2")}</span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-white py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider rounded-full border border-blue-200 mb-8">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                {t("home.hero.badge")}
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4 leading-tight">
                {t("home.hero.title")}
                <br />
                <span className="text-cyan-500">{t("home.hero.titleAccent")}</span>
              </h1>

              <p className="text-gray-700 text-lg mb-8 leading-relaxed">
                {t("home.hero.subtitle")}
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/lodge"
                  className="inline-flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold px-8 py-4 rounded-xl transition-all focus-visible-ring touch-manipulation"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">edit_square</span>
                  {t("home.hero.ctaLodge")}
                </Link>
                <Link
                    to="/track"
                    className="inline-flex items-center justify-center gap-2 bg-white border-2 border-gray-300 text-gray-900 font-bold px-8 py-4 rounded-xl hover:border-gray-400 transition-all focus-visible-ring touch-manipulation text-center"
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">track_changes</span>
                    {t("home.hero.ctaTrack")}
                </Link>
              </div>
            </div>

            {/* Right Image */}
            <div className="hidden lg:flex lg:justify-end">
              <style>{`
                @keyframes cityPulse {
                  0%, 100% { opacity: 1; }
                  50% { opacity: 0.8; }
                }
                .building { animation: cityPulse 4s ease-in-out infinite; }
                .building-1 { animation-delay: 0s; }
                .building-2 { animation-delay: 0.3s; }
                .building-3 { animation-delay: 0.6s; }
                .building-4 { animation-delay: 0.9s; }
                .building-5 { animation-delay: 1.2s; }
              `}</style>
              <div className="bg-gradient-to-b from-teal-950 via-teal-900 to-teal-800 rounded-3xl p-12 text-white relative overflow-hidden w-full max-w-md aspect-square flex items-end justify-center pb-8 shadow-2xl">
                <svg viewBox="0 0 600 500" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <linearGradient id="buildGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#0d9488', stopOpacity: 0.6 }} />
                      <stop offset="100%" style={{ stopColor: '#134e4a', stopOpacity: 0.9 }} />
                    </linearGradient>
                    <linearGradient id="buildGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#14b8a6', stopOpacity: 0.5 }} />
                      <stop offset="100%" style={{ stopColor: '#0f766e', stopOpacity: 0.95 }} />
                    </linearGradient>
                    <linearGradient id="buildGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#5eead4', stopOpacity: 0.4 }} />
                      <stop offset="100%" style={{ stopColor: '#0d9488', stopOpacity: 1 }} />
                    </linearGradient>
                  </defs>
                  
                  {/* Background glow */}
                  <circle cx="300" cy="100" r="400" fill="url(#buildGrad1)" opacity="0.1"/>
                  
                  {/* Building 1 - Left Small */}
                  <g className="building building-1">
                    <polygon points="80,400 100,250 140,250 160,400" fill="url(#buildGrad2)" stroke="rgba(94,234,212,0.3)" strokeWidth="1.5"/>
                    <line x1="100" y1="270" x2="140" y2="270" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="100" y1="295" x2="140" y2="295" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="100" y1="320" x2="140" y2="320" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="100" y1="345" x2="140" y2="345" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="100" y1="370" x2="140" y2="370" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="110" y1="250" x2="110" y2="400" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                    <line x1="130" y1="250" x2="130" y2="400" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                  </g>
                  
                  {/* Building 2 - Center Tall */}
                  <g className="building building-2">
                    <polygon points="140,380 160,80 220,80 240,380" fill="url(#buildGrad3)" stroke="rgba(94,234,212,0.4)" strokeWidth="2"/>
                    <line x1="160" y1="110" x2="220" y2="110" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="145" x2="220" y2="145" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="180" x2="220" y2="180" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="215" x2="220" y2="215" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="250" x2="220" y2="250" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="285" x2="220" y2="285" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="320" x2="220" y2="320" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="160" y1="355" x2="220" y2="355" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="175" y1="80" x2="175" y2="380" stroke="rgba(94,234,212,0.25)" strokeWidth="0.8"/>
                    <line x1="195" y1="80" x2="195" y2="380" stroke="rgba(94,234,212,0.25)" strokeWidth="0.8"/>
                    {/* Antenna */}
                    <line x1="190" y1="80" x2="190" y2="30" stroke="rgba(94,234,212,0.5)" strokeWidth="1.5"/>
                    <circle cx="190" cy="25" r="3" fill="rgba(94,234,212,0.6)"/>
                  </g>
                  
                  {/* Building 3 - Right Tall Center */}
                  <g className="building building-3">
                    <polygon points="220,360 245,120 305,120 330,360" fill="url(#buildGrad2)" stroke="rgba(94,234,212,0.35)" strokeWidth="1.8"/>
                    <line x1="245" y1="150" x2="305" y2="150" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="245" y1="185" x2="305" y2="185" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="245" y1="220" x2="305" y2="220" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="245" y1="255" x2="305" y2="255" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="245" y1="290" x2="305" y2="290" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="245" y1="325" x2="305" y2="325" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="263" y1="120" x2="263" y2="360" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                    <line x1="287" y1="120" x2="287" y2="360" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                  </g>
                  
                  {/* Building 4 - Right Tall */}
                  <g className="building building-4">
                    <polygon points="300,390 330,90 380,90 410,390" fill="url(#buildGrad3)" stroke="rgba(94,234,212,0.4)" strokeWidth="2"/>
                    <line x1="330" y1="120" x2="380" y2="120" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="160" x2="380" y2="160" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="200" x2="380" y2="200" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="240" x2="380" y2="240" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="280" x2="380" y2="280" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="320" x2="380" y2="320" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="330" y1="360" x2="380" y2="360" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                    <line x1="348" y1="90" x2="348" y2="390" stroke="rgba(94,234,212,0.25)" strokeWidth="0.8"/>
                    <line x1="365" y1="90" x2="365" y2="390" stroke="rgba(94,234,212,0.25)" strokeWidth="0.8"/>
                    {/* Top detail */}
                    <polygon points="355,90 345,60 365,60" fill="rgba(94,234,212,0.3)" stroke="rgba(94,234,212,0.5)" strokeWidth="1"/>
                  </g>
                  
                  {/* Building 5 - Far Right */}
                  <g className="building building-5">
                    <polygon points="390,420 410,280 450,280 470,420" fill="url(#buildGrad2)" stroke="rgba(94,234,212,0.3)" strokeWidth="1.5"/>
                    <line x1="410" y1="305" x2="450" y2="305" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="410" y1="335" x2="450" y2="335" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="410" y1="365" x2="450" y2="365" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="410" y1="395" x2="450" y2="395" stroke="rgba(94,234,212,0.4)" strokeWidth="1"/>
                    <line x1="422" y1="280" x2="422" y2="420" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                    <line x1="438" y1="280" x2="438" y2="420" stroke="rgba(94,234,212,0.2)" strokeWidth="0.8"/>
                  </g>
                </svg>
                
                <div className="text-center relative z-10">
                  <h3 className="text-3xl font-bold mb-1">{t("home.hero.rightTitle")}</h3>
                  <p className="text-teal-100 text-sm">{t("home.hero.rightSubtitle")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-16 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center py-4">
                <div className={`text-5xl md:text-6xl font-black ${stat.color} mb-3`}>
                  {stat.value}
                </div>
                <div className="text-slate-600 text-lg font-semibold">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Department Services Section */}
      {/* Department Services Section */}
      <section className="bg-white py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-2">{t("home.services.title")}</h2>
              <p className="text-lg text-gray-600">{t("home.services.subtitle")}</p>
            </div>
            <Link to="/departments" className="text-cyan-500 font-bold text-lg hover:text-cyan-600 flex items-center gap-2 focus-visible-ring touch-manipulation">
              {t("home.services.viewAll")}
              <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* ✅ FIXED: Now mapping over 'departments' from DB instead of static 'services' */}
            {departments.map((dept: any) => (
              <div key={dept.id} className="bg-gray-50 rounded-2xl p-6 hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer border border-gray-100 group touch-manipulation">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      {dept.icon || "account_balance"}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-400 group-hover:text-cyan-500 transition-colors" aria-hidden="true">arrow_outward</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{dept.name}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {dept.description || "Lodge complaints and track services for this department."}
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
