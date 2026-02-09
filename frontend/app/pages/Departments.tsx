import type { FC } from "react";

const Departments: FC = () => {
  const departments = [
    { title: "Water Supply", icon: "water_drop", location: "Block A" },
    { title: "Roads & Transport", icon: "add_road", location: "Block B" },
    { title: "Sanitation", icon: "delete", location: "Block C" },
    { title: "Electricity", icon: "bolt", location: "Block A" },
    { title: "Health", icon: "medical_services", location: "Block D" },
    { title: "Police", icon: "local_police", location: "Main HQ" },
    { title: "Education", icon: "school", location: "Block E" },
    { title: "Fire Safety", icon: "local_fire_department", location: "Block F" },
  ];

  return (
    <section className="bg-white py-20 px-6 lg:px-8">
      <div className="max-w-[1280px] mx-auto">
        <div className="mb-12">
          <h1 className="text-5xl font-black text-gray-900 mb-4">Department Directory</h1>
          <p className="text-lg text-gray-600">Find contact details and locations for all municipal departments.</p>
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
