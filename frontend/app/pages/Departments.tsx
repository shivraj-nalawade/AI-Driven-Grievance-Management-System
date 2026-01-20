import type { FC } from "react";

interface Department {
  name: string;
  icon: string;
  location: string;
}

const Departments: FC = () => {
  const allDepts: Department[] = [
    { name: "Water Supply", icon: "water_drop", location: "Block A" },
    { name: "Roads & Transport", icon: "add_road", location: "Block B" },
    { name: "Sanitation", icon: "delete", location: "Block C" },
    { name: "Electricity", icon: "bolt", location: "Block A" },
    { name: "Health", icon: "medical_services", location: "Block D" },
    { name: "Police", icon: "local_police", location: "Main HQ" },
    { name: "Education", icon: "school", location: "Block E" },
    { name: "Fire Safety", icon: "local_fire_department", location: "Block F" },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
        Department Directory
      </h2>
      <p className="text-gray-500 mb-8">
        Find contact details and locations for all municipal departments.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allDepts.map((dept, index) => (
          <div
            key={index}
            className="flex items-center gap-4 bg-white dark:bg-[#1e2327] p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm hover:border-primary/50 transition-colors cursor-pointer"
          >
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined">
                {dept.icon}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                {dept.name}
              </h3>
              <p className="text-sm text-gray-500">
                {dept.location}
              </p>
            </div>

            <span className="material-symbols-outlined ml-auto text-gray-300">
              chevron_right
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Departments;
