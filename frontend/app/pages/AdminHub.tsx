import React from "react";
import { Link } from "react-router";

const AdminHub: React.FC = () => {
  const sections = [
    {
      title: "Admin Dashboard",
      description: "Monitor system performance, view statistics and trends",
      icon: "dashboard",
      link: "/admin-dashboard",
      color: "from-blue-600 to-blue-700",
    },
    {
      title: "Department Management",
      description: "Manage departments, heads, and contact information",
      icon: "business",
      link: "/department-management",
      color: "from-purple-600 to-purple-700",
    },
    {
      title: "User Management",
      description: "Manage users, roles, and access permissions",
      icon: "group",
      link: "/user-management",
      color: "from-green-600 to-green-700",
    },
    {
      title: "Officer Dashboard",
      description: "View and manage citizen grievances",
      icon: "checklist",
      link: "/officer",
      color: "from-orange-600 to-orange-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-white/20 rounded-lg">
              <span className="material-symbols-outlined text-4xl">
                admin_panel_settings
              </span>
            </div>
            <div>
              <h1 className="text-4xl font-bold">Admin Control Center</h1>
              <p className="text-blue-100 mt-1">Grievance Management System</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-12 border-l-4 border-blue-600">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to Admin Hub
          </h2>
          <p className="text-gray-600 mb-4">
            Access all administration tools from this central hub. Manage your system,
            departments, users, and monitor grievances efficiently.
          </p>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="material-symbols-outlined text-green-600">
                check_circle
              </span>
              Real-time Analytics
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="material-symbols-outlined text-green-600">
                check_circle
              </span>
              Complete CRUD Operations
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span className="material-symbols-outlined text-green-600">
                check_circle
              </span>
              Data Export
            </div>
          </div>
        </div>

        {/* Navigation Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {sections.map((section, index) => (
            <Link
              key={index}
              to={section.link}
              className="group"
            >
              <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden h-full hover:-translate-y-1">
                {/* Card Header with Icon */}
                <div
                  className={`bg-gradient-to-r ${section.color} p-6 text-white flex items-start justify-between`}
                >
                  <div>
                    <h3 className="text-xl font-bold">{section.title}</h3>
                  </div>
                  <span className="material-symbols-outlined text-5xl opacity-20">
                    {section.icon}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  <p className="text-gray-600 mb-4">{section.description}</p>
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:text-blue-700">
                    <span>Access Now</span>
                    <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Stats</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border-l-4 border-blue-600 pl-4">
              <p className="text-gray-600 text-sm">Total Grievances</p>
              <p className="text-3xl font-bold text-gray-900">1,245</p>
            </div>
            <div className="border-l-4 border-green-600 pl-4">
              <p className="text-gray-600 text-sm">Resolved</p>
              <p className="text-3xl font-bold text-gray-900">892</p>
            </div>
            <div className="border-l-4 border-yellow-600 pl-4">
              <p className="text-gray-600 text-sm">In Progress</p>
              <p className="text-3xl font-bold text-gray-900">245</p>
            </div>
            <div className="border-l-4 border-red-600 pl-4">
              <p className="text-gray-600 text-sm">Pending</p>
              <p className="text-3xl font-bold text-gray-900">108</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 border-t border-gray-200 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600">
          <p>Grievance Management System v2.0 | All Rights Reserved © 2026</p>
        </div>
      </div>
    </div>
  );
};

export default AdminHub;
