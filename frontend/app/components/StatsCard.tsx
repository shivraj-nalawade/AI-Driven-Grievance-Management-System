import React from "react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  bgColor?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  trend,
  bgColor = "bg-blue-50",
}) => {
  return (
    <div className={`${bgColor} rounded-lg p-6 shadow-sm border border-gray-100`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
          {trend && (
            <div className={`mt-2 text-sm font-medium ${trend.isPositive ? "text-green-600" : "text-red-600"}`}>
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}% from last period
            </div>
          )}
        </div>
        <div className="text-3xl text-gray-400 material-symbols-outlined">
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
