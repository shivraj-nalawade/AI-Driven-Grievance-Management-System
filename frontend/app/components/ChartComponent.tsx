import React from "react";

interface ChartData {
  label: string;
  value: number;
}

interface ChartComponentProps {
  title: string;
  data: ChartData[];
  type?: "bar" | "line";
}

const ChartComponent: React.FC<ChartComponentProps> = ({
  title,
  data,
  type = "bar",
}) => {
  const maxValue = Math.max(...data.map((d) => d.value));
  const normalizedData = data.map((d) => ({
    ...d,
    percentage: (d.value / maxValue) * 100,
  }));

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">{title}</h3>

      {type === "bar" ? (
        <div className="space-y-4">
          {normalizedData.map((item, index) => (
            <div key={index}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">
                  {item.label}
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {item.value}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-end justify-around h-64 gap-2">
          {normalizedData.map((item, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <div
                className="bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all duration-300"
                style={{
                  width: "40px",
                  height: `${item.percentage}%`,
                }}
              />
              <span className="text-xs font-medium text-gray-700 text-center">
                {item.label}
              </span>
              <span className="text-xs font-bold text-gray-900">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChartComponent;
