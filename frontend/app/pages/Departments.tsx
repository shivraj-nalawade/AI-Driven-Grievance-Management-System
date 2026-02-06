import type { FC } from "react";
import { useI18n } from "../lib/i18n";

const Departments: FC = () => {
  const { t } = useI18n();
  const departments = [
    { title: t("departments.water"), icon: "water_drop", location: t("departments.blockA") },
    { title: t("departments.roads"), icon: "add_road", location: t("departments.blockB") },
    { title: t("departments.sanitation"), icon: "delete", location: t("departments.blockC") },
    { title: t("departments.electricity"), icon: "bolt", location: t("departments.blockA") },
    { title: t("departments.health"), icon: "medical_services", location: t("departments.blockD") },
    { title: t("departments.police"), icon: "local_police", location: t("departments.mainHq") },
    { title: t("departments.education"), icon: "school", location: t("departments.blockE") },
    { title: t("departments.fire"), icon: "local_fire_department", location: t("departments.blockF") },
  ];

  return (
    <section className="bg-white py-20 px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto">
        <div className="mb-12">
          <h1 className="text-5xl font-black text-gray-900 mb-4">{t("departments.title")}</h1>
          <p className="text-lg text-gray-600">{t("departments.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {departments.map((dept) => (
            <div
              key={dept.title}
              className="bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-all cursor-pointer border border-gray-100 group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-600 text-2xl group-hover:bg-cyan-500 group-hover:text-white transition-colors flex-shrink-0">
                  <span className="material-symbols-outlined text-3xl">{dept.icon}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-gray-900 leading-tight">{dept.title}</h3>
                  <p className="text-sm text-gray-600">{dept.location}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gray-400 group-hover:text-cyan-500 transition-colors float-right">arrow_forward</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Departments;
