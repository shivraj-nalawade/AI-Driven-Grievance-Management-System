import React, { useState } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FilterBar from "../components/FilterBar";
import { useI18n } from "../lib/i18n";

interface Department {
  id: string;
  name: string;
  code: string;
  head: string;
  email: string;
  phone: string;
  createdAt: string;
}

const DepartmentManagement: React.FC = () => {
  const { t } = useI18n();
  const [departments, setDepartments] = useState<Department[]>([
    {
      id: "1",
      name: "Water Supply",
      code: "WS001",
      head: "John Doe",
      email: "john@dept.gov.in",
      phone: "9876543210",
      createdAt: "2025-01-15",
    },
    {
      id: "2",
      name: "Roads & Highways",
      code: "RH002",
      head: "Jane Smith",
      email: "jane@dept.gov.in",
      phone: "9876543211",
      createdAt: "2025-01-10",
    },
    {
      id: "3",
      name: "Sanitation",
      code: "SAN003",
      head: "Mike Johnson",
      email: "mike@dept.gov.in",
      phone: "9876543212",
      createdAt: "2024-12-20",
    },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    head: "",
    email: "",
    phone: "",
  });

  const filteredDepartments = departments.filter((dept) => {
    if (dateFrom && new Date(dept.createdAt) < new Date(dateFrom)) return false;
    if (dateTo && new Date(dept.createdAt) > new Date(dateTo)) return false;
    return true;
  });

  const handleOpenModal = (dept?: Department) => {
    if (dept) {
      setSelectedDept(dept);
      setIsEditing(true);
      setFormData({
        name: dept.name,
        code: dept.code,
        head: dept.head,
        email: dept.email,
        phone: dept.phone,
      });
    } else {
      setIsEditing(false);
      setSelectedDept(null);
      setFormData({
        name: "",
        code: "",
        head: "",
        email: "",
        phone: "",
      });
    }
    setModalOpen(true);
  };

  const handleSave = () => {
    if (isEditing && selectedDept) {
      setDepartments(
        departments.map((d) =>
          d.id === selectedDept.id ? { ...d, ...formData } : d
        )
      );
    } else {
      const newDept: Department = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setDepartments([...departments, newDept]);
    }
    setModalOpen(false);
  };

  const handleDelete = (dept: Department) => {
    if (confirm(t("deptMgmt.deleteConfirm", { name: dept.name }))) {
      setDepartments(departments.filter((d) => d.id !== dept.id));
    }
  };

  const handleExport = () => {
    const headers = [
      t("common.idLabel"),
      t("deptMgmt.columns.name"),
      t("deptMgmt.columns.code"),
      t("deptMgmt.columns.head"),
      t("deptMgmt.columns.email"),
      t("deptMgmt.columns.phone"),
      t("deptMgmt.columns.created"),
    ];
    const rows = filteredDepartments.map((d) => [
      d.id,
      d.name,
      d.code,
      d.head,
      d.email,
      d.phone,
      d.createdAt,
    ]);

    const csv =
      [headers, ...rows].map((row) => row.join(",")).join("\n") + "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `departments-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const columns = [
    { key: "name", label: t("deptMgmt.columns.name") },
    { key: "code", label: t("deptMgmt.columns.code") },
    { key: "head", label: t("deptMgmt.columns.head") },
    { key: "email", label: t("deptMgmt.columns.email") },
    { key: "phone", label: t("deptMgmt.columns.phone") },
    {
      key: "createdAt",
      label: t("deptMgmt.columns.created"),
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {t("deptMgmt.title")}
            </h1>
            <p className="text-gray-600">{t("deptMgmt.subtitle")}</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <span className="material-symbols-outlined">add</span>
            {t("deptMgmt.add")}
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">
              {t("deptMgmt.total")}
            </p>
            <h3 className="text-3xl font-bold text-gray-900">
              {departments.length}
            </h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">
              {t("deptMgmt.activeThisMonth")}
            </p>
            <h3 className="text-3xl font-bold text-gray-900">
              {filteredDepartments.length}
            </h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">
              {t("deptMgmt.successRate")}
            </p>
            <h3 className="text-3xl font-bold text-gray-900">100%</h3>
          </div>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          data={filteredDepartments}
          emptyMessage={t("deptMgmt.empty")}
          actions={[
            {
              label: t("deptMgmt.edit"),
              icon: "edit",
              onClick: (dept) => handleOpenModal(dept as Department),
              variant: "primary",
            },
            {
              label: t("deptMgmt.delete"),
              icon: "delete",
              onClick: (dept) => handleDelete(dept as Department),
              variant: "danger",
            },
          ]}
        />
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        title={isEditing ? t("deptMgmt.modal.editTitle") : t("deptMgmt.modal.addTitle")}
        onClose={() => setModalOpen(false)}
        onConfirm={handleSave}
        confirmText={isEditing ? t("deptMgmt.modal.update") : t("deptMgmt.modal.create")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("deptMgmt.form.name")}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("deptMgmt.form.namePlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("deptMgmt.form.code")}
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("deptMgmt.form.codePlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("deptMgmt.form.head")}
            </label>
            <input
              type="text"
              value={formData.head}
              onChange={(e) =>
                setFormData({ ...formData, head: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("deptMgmt.form.headPlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("deptMgmt.form.email")}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("deptMgmt.form.emailPlaceholder")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t("deptMgmt.form.phone")}
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder={t("deptMgmt.form.phonePlaceholder")}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;
