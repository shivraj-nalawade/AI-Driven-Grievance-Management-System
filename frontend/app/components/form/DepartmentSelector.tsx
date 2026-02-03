import React from 'react';

interface Department {
  value: string;
  label: string;
  icon: string;
}

interface DepartmentSelectorProps {
  departments: Department[];
  selectedDepartment: string;
  onChange: (department: string) => void;
}

const DepartmentSelector: React.FC<DepartmentSelectorProps> = ({
  departments,
  selectedDepartment,
  onChange,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {departments.map(dept => (
        <label key={dept.value} className="cursor-pointer group relative">
          <input
            type="radio"
            name="department"
            value={dept.value}
            checked={selectedDepartment === dept.value}
            onChange={() => onChange(dept.value)}
            className="peer sr-only"
          />
          <div
            className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all h-full aspect-square sm:aspect-auto ${
              selectedDepartment === dept.value
                ? 'border-cyan-500 bg-cyan-500/5'
                : 'border-transparent bg-slate-50 hover:border-slate-200'
            }`}
          >
            <span
              className={`material-symbols-outlined text-3xl ${
                selectedDepartment === dept.value
                  ? 'text-cyan-500'
                  : 'text-slate-400'
              }`}
            >
              {dept.icon}
            </span>
            <span
              className={`text-sm font-bold text-center leading-tight ${
                selectedDepartment === dept.value
                  ? 'text-cyan-500'
                  : 'text-slate-600'
              }`}
            >
              {dept.label}
            </span>
          </div>
          {selectedDepartment === dept.value && (
            <div className="absolute top-2 right-2 w-4 h-4 bg-cyan-500 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[10px] text-white font-bold">
                check
              </span>
            </div>
          )}
        </label>
      ))}
    </div>
  );
};

export { DepartmentSelector };
export type { DepartmentSelectorProps };
