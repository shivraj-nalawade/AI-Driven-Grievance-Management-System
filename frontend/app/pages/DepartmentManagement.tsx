import React, { useState, useMemo, useEffect } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FilterBar from "../components/FilterBar";
import { useI18n } from "../lib/i18n";
import { useQuery, useMutation } from "urql";
import { GET_DEPARTMENTS, CREATE_DEPARTMENT } from "../lib/queriesNew";

// 1. Updated Interface
interface Department {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  head?: string;
  phone?: string;
  createdAt?: string;
}

// 🌟 THE FIX: Isolated Modal Component
// This prevents the main page from re-rendering on every keystroke!
const DepartmentFormModal = ({ isOpen, onClose, dept, t, reExecuteQuery }: any) => {
  const [, createDept] = useMutation(CREATE_DEPARTMENT);
  const isEditing = !!dept;

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    shortDescription: "",
    email: "",
  });

  // Reset form cleanly when opening or switching departments
  useEffect(() => {
    if (isOpen) {
      if (dept) {
        setFormData({
          name: dept.name,
          slug: dept.slug,
          shortDescription: "", 
          email: dept.contactEmail,
        });
      } else {
        setFormData({ name: "", slug: "", shortDescription: "", email: "" });
      }
    }
  }, [isOpen, dept]);

  const handleSave = async () => {
    if (isEditing) {
      alert("Update mutation not implemented yet.");
    } else {
      const result = await createDept({
        name: formData.name,
        desc: formData.shortDescription || `Services for ${formData.name}`,
      });

      if (result.error) {
        alert("Error: " + result.error.message);
      } else {
        onClose();
        reExecuteQuery({ requestPolicy: 'network-only' }); // Refreshes the table
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? t("deptMgmt.modal.editTitle") : t("deptMgmt.modal.addTitle")}
      onClose={onClose}
      onConfirm={handleSave}
      confirmText={isEditing ? t("deptMgmt.modal.update") : t("deptMgmt.modal.create")}
    >
      <div className="space-y-4 p-2">
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1">{t("deptMgmt.form.name")} *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. Water Supply"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1">Short Description *</label>
          <input
            type="text"
            required
            value={formData.shortDescription}
            onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            placeholder="One line about this department"
          />
        </div>

        {!isEditing && (
            <p className="text-xs text-gray-500 italic">Code and Email will be auto-generated from the name.</p>
        )}
      </div>
    </Modal>
  );
};


const DepartmentManagement: React.FC = () => {
  const { t } = useI18n();

  // 2. AUTH CHECK
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

useEffect(() => {
  const role = localStorage.getItem("user_role")?.toUpperCase();
  setIsSuperAdmin(role === "SUPER_ADMIN");
}, []);

  // 3. FETCH DATA
  const [{ data, fetching }, reExecuteQuery] = useQuery({ query: GET_DEPARTMENTS });

  // 4. UI STATES
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const departments: Department[] = data?.departments ?? [];

  const filteredDepartments = useMemo(() => {
    return departments.filter((dept) => {
      if (dateFrom && dept.createdAt && new Date(dept.createdAt) < new Date(dateFrom)) return false;
      if (dateTo && dept.createdAt && new Date(dept.createdAt) > new Date(dateTo)) return false;
      return true;
    });
  }, [departments, dateFrom, dateTo]);

  const handleOpenModal = (dept?: Department) => {
    setSelectedDept(dept || null);
    setModalOpen(true);
  };

  const handleDelete = (dept: Department) => {
    if (confirm(t("deptMgmt.deleteConfirm", { name: dept.name }))) {
        alert("Delete mutation required in Django.");
    }
  };

  const handleExport = () => {
    const headers = [t("deptMgmt.columns.name"), "Code/Slug", t("deptMgmt.columns.email")];
    const rows = filteredDepartments.map((d) => [d.name, d.slug, d.contactEmail]);
    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n") + "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `departments.csv`;
    a.click();
  };

  const columns = [
    { key: "name", label: t("deptMgmt.columns.name") },
    { key: "slug", label: "Code (Slug)" },
    { key: "head", label: t("deptMgmt.columns.head"), render: (h: string) => h || "N/A" },
    { key: "contactEmail", label: t("deptMgmt.columns.email") },
  ];

  if (fetching) return <div className="p-8 text-center text-blue-600 font-bold">Connecting to Database...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("deptMgmt.title")}</h1>
            <p className="text-gray-600">{t("deptMgmt.subtitle")}</p>
          </div>
          
          {isSuperAdmin && (
            <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-shadow shadow-md">
              <span className="material-symbols-outlined">add</span>
              {t("deptMgmt.add")}
            </button>
          )}
        </div>

        <div className="mb-8">
          <FilterBar dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={setDateFrom} onDateToChange={setDateTo} onExport={handleExport} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("deptMgmt.total")}</p>
            <h3 className="text-3xl font-bold text-gray-900">{departments.length}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("deptMgmt.activeThisMonth")}</p>
            <h3 className="text-3xl font-bold text-blue-600">{filteredDepartments.length}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("deptMgmt.successRate")}</p>
            <h3 className="text-3xl font-bold text-green-600">100%</h3>
          </div>
        </div>

        <Table
          columns={columns}
          data={filteredDepartments}
          emptyMessage={t("deptMgmt.empty")}
          actions={isSuperAdmin ? [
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
          ] : []}
        />
      </div>

      {/* 🌟 Isolated Modal component replaces the inline code */}
      <DepartmentFormModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        dept={selectedDept} 
        t={t} 
        reExecuteQuery={reExecuteQuery} 
      />
    </div>
  );
};

export default DepartmentManagement;