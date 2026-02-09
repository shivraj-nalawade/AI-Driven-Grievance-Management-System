import React from "react";

type Props = {
  status: string;
  onStatusChange: (s: string) => void;
  category: string;
  onCategoryChange: (c: string) => void;
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (d: string) => void;
  onDateToChange: (d: string) => void;
  search: string;
  onSearchChange: (s: string) => void;
  categories: string[];
};

const Filters: React.FC<Props> = ({
  status,
  onStatusChange,
  category,
  onCategoryChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  search,
  onSearchChange,
  categories,
}) => {
  return (
    <div className="bg-white dark:bg-[#111216] p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-gray-50 dark:bg-gray-900"
          >
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-gray-50 dark:bg-gray-900"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-gray-50 dark:bg-gray-900"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-gray-50 dark:bg-gray-900"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm text-gray-600 mb-1">Search</label>
          <input
            type="search"
            placeholder="Search by title, id, or description"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-gray-50 dark:bg-gray-900"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              onStatusChange("");
              onCategoryChange("");
              onDateFromChange("");
              onDateToChange("");
              onSearchChange("");
            }}
            className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded text-sm"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default Filters;
