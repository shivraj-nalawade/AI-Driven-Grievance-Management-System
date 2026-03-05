import React, { useState } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FilterBar from "../components/FilterBar";
import { useI18n } from "../lib/i18n";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "officer" | "citizen";
  department: string;
  status: "active" | "inactive" | "pending";
  createdAt: string;
}

const UserManagement: React.FC = () => {
  const { t } = useI18n();
  const [users, setUsers] = useState<User[]>([
    {
      id: "1",
      name: "Admin User",
      email: "admin@gms.gov.in",
      role: "admin",
      department: "Administration",
      status: "active",
      createdAt: "2025-01-01",
    },
    {
      id: "2",
      name: "Officer John",
      email: "john@gms.gov.in",
      role: "officer",
      department: "Water Supply",
      status: "active",
      createdAt: "2025-01-05",
    },
    {
      id: "3",
      name: "Citizen Jane",
      email: "jane@citizen.com",
      role: "citizen",
      department: "N/A",
      status: "active",
      createdAt: "2025-01-10",
    },
    {
      id: "4",
      name: "Officer Mike",
      email: "mike@gms.gov.in",
      role: "officer",
      department: "Roads & Highways",
      status: "pending",
      createdAt: "2025-01-20",
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    role: "admin" | "officer" | "citizen";
    department: string;
    status: "active" | "inactive" | "pending";
  }>({
    name: "",
    email: "",
    role: "citizen",
    department: "",
    status: "active",
  });

  const filteredUsers = users.filter((user) => {
    if (dateFrom && new Date(user.createdAt) < new Date(dateFrom))
      return false;
    if (dateTo && new Date(user.createdAt) > new Date(dateTo)) return false;
    return true;
  });

  const handleOpenModal = (user?: User) => {
    if (user) {
      setSelectedUser(user);
      setIsEditing(true);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        status: user.status,
      });
    } else {
      setIsEditing(false);
      setSelectedUser(null);
      setFormData({
        name: "",
        email: "",
        role: "citizen",
        department: "",
        status: "active",
      });
    }
    setModalOpen(true);
  };

  const handleSave = () => {
    if (isEditing && selectedUser) {
      setUsers(
        users.map((u) => (u.id === selectedUser.id ? { ...u, ...formData } : u))
      );
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setUsers([...users, newUser]);
    }
    setModalOpen(false);
  };

  const handleDelete = (user: User) => {
    if (confirm(t("userMgmt.deleteConfirm", { name: user.name }))) {
      setUsers(users.filter((u) => u.id !== user.id));
    }
  };

  const handleExport = () => {
    const headers = [
      t("common.idLabel"),
      t("userMgmt.columns.name"),
      t("userMgmt.columns.email"),
      t("userMgmt.columns.role"),
      t("userMgmt.columns.department"),
      t("userMgmt.columns.status"),
      t("userMgmt.columns.joined"),
    ];
    const rows = filteredUsers.map((u) => [
      u.id,
      u.name,
      u.email,
      u.role,
      u.department,
      u.status,
      u.createdAt,
    ]);

    const csv =
      [headers, ...rows].map((row) => row.join(",")).join("\n") + "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800";
      case "officer":
        return "bg-blue-100 text-blue-800";
      case "citizen":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const columns = [
    { key: "name", label: t("userMgmt.columns.name") },
    { key: "email", label: t("userMgmt.columns.email") },
    {
      key: "role",
      label: t("userMgmt.columns.role"),
      render: (role: string) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(role)}`}>
          {role === "admin"
            ? t("userMgmt.role.admin")
            : role === "officer"
              ? t("userMgmt.role.officer")
              : t("userMgmt.role.citizen")}
        </span>
      ),
    },
    { key: "department", label: t("userMgmt.columns.department") },
    {
      key: "status",
      label: t("userMgmt.columns.status"),
      render: (status: string) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
            status
          )}`}
        >
          {status === "pending"
            ? t("userMgmt.status.pending")
            : status === "inactive"
              ? t("userMgmt.status.inactive")
              : t("userMgmt.status.active")}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: t("userMgmt.columns.joined"),
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ];

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    admins: users.filter((u) => u.role === "admin").length,
    officers: users.filter((u) => u.role === "officer").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {t("userMgmt.title")}
            </h1>
            <p className="text-gray-600">{t("userMgmt.subtitle")}</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <span className="material-symbols-outlined">person_add</span>
            {t("userMgmt.add")}
          </button>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <FilterBar
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onExport={handleExport}
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">
              {t("userMgmt.total")}
            </p>
            <h3 className="text-3xl font-bold text-gray-900">{stats.total}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.active")}</p>
            <h3 className="text-3xl font-bold text-green-600">
              {stats.active}
            </h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.officers")}</p>
            <h3 className="text-3xl font-bold text-blue-600">
              {stats.officers}
            </h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.admins")}</p>
            <h3 className="text-3xl font-bold text-red-600">{stats.admins}</h3>
          </div>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={filteredUsers}
          emptyMessage={t("userMgmt.empty")}
          actions={[
            {
              label: t("userMgmt.edit"),
              icon: "edit",
              onClick: (user) => handleOpenModal(user as User),
              variant: "primary",
            },
            {
              label: t("userMgmt.delete"),
              icon: "delete",
              onClick: (user) => handleDelete(user as User),
              variant: "danger",
            },
          ]}
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        title={isEditing ? t("userMgmt.modal.editTitle") : t("userMgmt.modal.addTitle")}
        onClose={() => setModalOpen(false)}
        onConfirm={handleSave}
        confirmText={isEditing ? t("userMgmt.modal.update") : t("userMgmt.modal.create")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("userMgmt.form.fullName")}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("userMgmt.form.namePlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("userMgmt.form.email")}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("userMgmt.form.emailPlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("userMgmt.form.role")}
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  role: e.target.value as "admin" | "officer" | "citizen",
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="citizen">{t("userMgmt.role.citizen")}</option>
              <option value="officer">{t("userMgmt.role.officer")}</option>
              <option value="admin">{t("userMgmt.role.admin")}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("userMgmt.form.department")}
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("userMgmt.form.departmentPlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("userMgmt.form.status")}
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  status: e.target.value as "active" | "inactive" | "pending",
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">{t("userMgmt.status.pending")}</option>
              <option value="active">{t("userMgmt.status.active")}</option>
              <option value="inactive">{t("userMgmt.status.inactive")}</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
