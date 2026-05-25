import React, { useState, useMemo } from "react";
import Table from "../components/Table";
import Modal from "../components/Modal";
import FilterBar from "../components/FilterBar";
import { useI18n } from "../lib/i18n";
import { useQuery, useMutation } from "urql";
import { GET_USERS, CREATE_USER, GET_DEPARTMENTS } from "../lib/queriesNew";

interface User {
  id: string;
  username: string; 
  email: string;
  role: string;      // From UserProfile
  isStaff: boolean; 
  isActive: boolean; 
  department?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

const UserManagement: React.FC = () => {
  const { t } = useI18n();

  // 1. DATA & MUTATIONS
  const [{ data: userData, fetching: userFetching }, reExecuteUsers] = useQuery({ query: GET_USERS });
  const [{ data: deptData }] = useQuery({ query: GET_DEPARTMENTS });
  const [, createUser] = useMutation(CREATE_USER);

  // UI States
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "", 
    role: "officer" as "admin" | "officer" | "dept_head",
    departmentId: "",
  });

  const users: User[] = userData?.users ?? [];
  const departments = deptData?.departments ?? [];

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (dateFrom && user.createdAt && new Date(user.createdAt) < new Date(dateFrom)) return false;
      if (dateTo && user.createdAt && new Date(user.createdAt) > new Date(dateTo)) return false;
      return true;
    });
  }, [users, dateFrom, dateTo]);

  const handleOpenModal = (user?: User) => {
    if (user) {
      setSelectedUser(user);
      setIsEditing(true);
      setFormData({
        name: user.username,
        email: user.email,
        password: "",
        role: user.role?.toLowerCase() === 'super_admin' ? 'admin' : (user.role?.toLowerCase() === 'dept_head' ? 'dept_head' : 'officer'),
        departmentId: user.department?.id || "",
      });
    } else {
      setIsEditing(false);
      setSelectedUser(null);
      setFormData({ name: "", email: "", password: "", role: "officer", departmentId: "" });
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (isEditing) {
      alert("Edit user mutation not implemented yet.");
    } else {
      const result = await createUser({
        username: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role === 'admin' ? 'SUPER_ADMIN' : 
              formData.role === 'dept_head' ? 'DEPT_HEAD' : 'OFFICER',
        deptId: formData.departmentId || null
      });

      if (result.error) {
        alert("Error: " + result.error.message);
      } else {
        setModalOpen(false);
        reExecuteUsers({ requestPolicy: 'network-only' });
      }
    }
  };

  const handleDelete = (user: User) => {
    if (confirm(t("userMgmt.deleteConfirm", { name: user.username }))) {
      console.log("Delete Request for ID:", user.id);
    }
  };

  const handleExport = () => {
    // 1. Grab your JWT token from local storage
    const token = localStorage.getItem("token"); // (Make sure this matches what you called it in your Login component!)
    
    if (!token) {
      alert("Authentication token missing. Please log in again.");
      return;
    }

    // 2. Attach the token to the end of the URL
    const downloadUrl = `http://127.0.0.1:8000/api/reports/users/?token=${token}`;
    
    // 3. Trigger download
    window.open(downloadUrl, "_blank");
  };

  const columns = [
    { key: "username", label: t("userMgmt.columns.name") },
    { key: "email", label: t("userMgmt.columns.email") },
    {
      key: "role",
      label: t("userMgmt.columns.role"),
      render: (role: string) => {
        const roleMap: Record<string, { label: string; color: string }> = {
          SUPER_ADMIN: { label: "Super Admin", color: "bg-purple-100 text-purple-800" },
          DEPT_HEAD: { label: "Dept Head", color: "bg-amber-100 text-amber-800" },
          OFFICER: { label: "Officer", color: "bg-blue-100 text-blue-800" },
          CITIZEN: { label: "Citizen", color: "bg-green-100 text-green-800" },
        };
        const config = roleMap[role] || { label: role, color: "bg-gray-100 text-gray-800" };
        return (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    { 
      key: "department", 
      label: "Department", 
      render: (dept: any) => dept?.name || <span className="text-gray-400">N/A</span> 
    },
    {
      key: "isActive",
      label: t("userMgmt.columns.status"),
      render: (isActive: boolean) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
          {isActive ? t("userMgmt.status.active") : t("userMgmt.status.inactive")}
        </span>
      ),
    },
  ];

  const stats = {
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    officers: users.filter((u) => u.role === "OFFICER" || u.role === "DEPT_HEAD").length,
    admins: users.filter((u) => u.role === "SUPER_ADMIN").length,
  };

  if (userFetching) return <div className="p-10 text-center">Syncing with database...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{t("userMgmt.title")}</h1>
            <p className="text-gray-600">{t("userMgmt.subtitle")}</p>
          </div>
          <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
            <span className="material-symbols-outlined">person_add</span>
            {t("userMgmt.add")}
          </button>
        </div>

        <div className="mb-8">
          <FilterBar dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={setDateFrom} onDateToChange={setDateTo} onExport={handleExport} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.total")}</p>
            <h3 className="text-3xl font-bold text-gray-900">{stats.total}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.active")}</p>
            <h3 className="text-3xl font-bold text-green-600">{stats.active}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">{t("userMgmt.officers")}</p>
            <h3 className="text-3xl font-bold text-blue-600">{stats.officers}</h3>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <p className="text-gray-600 text-sm font-medium mb-1">Admins</p>
            <h3 className="text-3xl font-bold text-purple-600">{stats.admins}</h3>
          </div>
        </div>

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

      <Modal
        isOpen={modalOpen}
        title={isEditing ? t("userMgmt.modal.editTitle") : t("userMgmt.modal.addTitle")}
        onClose={() => setModalOpen(false)}
        onConfirm={handleSave}
        confirmText={isEditing ? t("userMgmt.modal.update") : t("userMgmt.modal.create")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t("userMgmt.form.fullName")} (Username) *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t("userMgmt.form.email")} *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {!isEditing && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Initial Password *</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t("userMgmt.form.role")} *</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="officer">{t("userMgmt.role.officer")}</option>
                <option value="dept_head">Department Head</option>
                <option value="admin">Super Admin</option>
              </select>
            </div>

            {formData.role !== 'admin' && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Assign Department *</label>
                <select
                  required
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Dept</option>
                  {departments.map((dept: any) => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;