import React, { useState, useMemo, useEffect } from "react";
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
  role: string;      
  isStaff: boolean; 
  isActive: boolean; 
  department?: {
    id: string;
    name: string;
  };
  createdAt: string;
}

// 🌟 ISOLATED MODAL WITH ROLE-BASED ACCESS CONTROL
const UserFormModal = ({ isOpen, onClose, user, departments, t, reExecuteUsers, currentUserRole, currentUserDeptId }: any) => {
  const [, createUser] = useMutation(CREATE_USER);
  const isEditing = !!user;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "officer",
    departmentId: "",
  });

  // Find the exact department name from the database payload to show on the locked badge
  const currentDeptName = departments.find((d: any) => String(d.id) === String(currentUserDeptId))?.name || "Your Department";

  // Reset the form cleanly whenever the modal opens or the selected user changes
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setFormData({
          name: user.username,
          email: user.email,
          password: "",
          role: user.role?.toLowerCase() === 'super_admin' ? 'admin' : (user.role?.toLowerCase() === 'dept_head' ? 'dept_head' : 'officer'),
          departmentId: user.department?.id || "",
        });
      } else {
        // 🔐 SECURITY: If Dept Head, lock their new user to 'officer' and their own database department ID
        setFormData({ 
          name: "", 
          email: "", 
          password: "", 
          role: "officer", 
          departmentId: currentUserRole === "DEPT_HEAD" ? currentUserDeptId : "" 
        });
      }
    }
  }, [isOpen, user, currentUserRole, currentUserDeptId]);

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
        // 🔐 SECURITY: Force the Dept Head's ID so they cannot assign to other departments
        deptId: currentUserRole === "DEPT_HEAD" ? currentUserDeptId : (formData.departmentId || null)
      });

      if (result.error) {
        alert("Error: " + result.error.message);
      } else {
        onClose();
        reExecuteUsers({ requestPolicy: 'network-only' });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? t("userMgmt.modal.editTitle") : t("userMgmt.modal.addTitle")}
      onClose={onClose}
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
          {/* 🔐 SECURITY UI: Super Admins get the dropdown. Dept Heads get a locked visual badge. */}
          {currentUserRole === 'SUPER_ADMIN' ? (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t("userMgmt.form.role")} *</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="officer">{t("userMgmt.role.officer")}</option>
                <option value="dept_head">Department Head</option>
                <option value="admin">Super Admin</option>
              </select>
            </div>
          ) : (
             <div className="flex flex-col justify-center">
               <label className="block text-sm font-bold text-gray-700 mb-1">Assigned Role</label>
               <span className="px-3 py-2 bg-gray-100 rounded-md text-gray-500 border border-gray-200 font-semibold cursor-not-allowed flex items-center gap-2">
                 <span className="material-symbols-outlined text-sm">lock</span>
                 Officer
               </span>
             </div>
          )}

          {/* 🔐 SECURITY UI: Super Admins get the dropdown. Dept Heads get their specific department locked in. */}
          {currentUserRole === 'SUPER_ADMIN' ? (
            formData.role !== 'admin' && (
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
            )
          ) : (
            <div className="flex flex-col justify-center">
               <label className="block text-sm font-bold text-gray-700 mb-1">Assigned Department</label>
               <span className="px-3 py-2 bg-blue-50 rounded-md text-blue-700 border border-blue-200 font-semibold cursor-not-allowed flex items-center gap-2 truncate">
                 <span className="material-symbols-outlined text-sm">lock</span>
                 {currentDeptName}
               </span>
             </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

const UserManagement: React.FC = () => {
  const { t } = useI18n();

  // 🔐 AUTHENTICATION MOCKS
  // Replace these with your actual auth hooks/context
  // const rawUserRole: string = "DEPT_HEAD"; // Test by changing to "SUPER_ADMIN", "DEPT_HEAD", or "OFFICER"
  // const currentUserRole = rawUserRole?.toUpperCase() || ""; 
  // const currentUserDeptId = "1"; // Replace with logged-in user's DB department ID

  // // Boolean flag to hide interface elements from basic officers
  // const canManageUsers = currentUserRole === "SUPER_ADMIN" || currentUserRole === "DEPT_HEAD";

  // 🔐 AUTHENTICATION - Read the actual data saved during Login
  // 🔐 WITH THIS:
const [currentUserRole, setCurrentUserRole] = useState("");
const [currentUserDeptId, setCurrentUserDeptId] = useState("");
const [isMounted, setIsMounted] = useState(false);

useEffect(() => {
  const role = (localStorage.getItem("user_role") || "OFFICER").toUpperCase();
  const deptId = localStorage.getItem("user_dept_id") || "";
  setCurrentUserRole(role);
  setCurrentUserDeptId(deptId);
  setIsMounted(true);
}, []);

// Ensure the rest of your component checks isMounted before rendering
const canManageUsers = isMounted && (currentUserRole === "SUPER_ADMIN" || currentUserRole === "DEPT_HEAD");

  const [{ data: userData, fetching: userFetching }, reExecuteUsers] = useQuery({ query: GET_USERS });
  const [{ data: deptData }] = useQuery({ query: GET_DEPARTMENTS });

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const users: User[] = userData?.users ?? [];
  const departments = deptData?.departments ?? [];

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      // 🔐 SECURITY: If the user is a DEPT_HEAD, only display users belonging to their database department
      if (currentUserRole === "DEPT_HEAD" && user.department?.id !== currentUserDeptId) return false;

      if (dateFrom && user.createdAt && new Date(user.createdAt) < new Date(dateFrom)) return false;
      if (dateTo && user.createdAt && new Date(user.createdAt) > new Date(dateTo)) return false;
      return true;
    });
  }, [users, dateFrom, dateTo, currentUserRole, currentUserDeptId]);

  const handleOpenModal = (user?: User) => {
    setSelectedUser(user || null);
    setModalOpen(true);
  };

  const handleDelete = (user: User) => {
    if (confirm(t("userMgmt.deleteConfirm", { name: user.username }))) {
      console.log("Delete Request for ID:", user.id);
    }
  };

  const handleExport = () => {
    const token = localStorage.getItem("token"); 
    if (!token) {
      alert("Authentication token missing. Please log in again.");
      return;
    }
    const downloadUrl = `http://127.0.0.1:8000/api/reports/users/?token=${token}`;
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
    total: filteredUsers.length,
    active: filteredUsers.filter((u) => u.isActive).length,
    officers: filteredUsers.filter((u) => u.role === "OFFICER" || u.role === "DEPT_HEAD").length,
    admins: filteredUsers.filter((u) => u.role === "SUPER_ADMIN").length,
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
          
          {/* 🔐 SECURITY: Hide Add User button from regular officers */}
          {canManageUsers && (
            <button onClick={() => handleOpenModal()} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
              <span className="material-symbols-outlined">person_add</span>
              {t("userMgmt.add")}
            </button>
          )}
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
          // 🔐 SECURITY: Hide actions array if the user is a normal officer
          actions={canManageUsers ? [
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
          ] : []}
        />
      </div>

      <UserFormModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        user={selectedUser} 
        departments={departments} 
        t={t} 
        reExecuteUsers={reExecuteUsers} 
        currentUserRole={currentUserRole}
        currentUserDeptId={currentUserDeptId}
      />
    </div>
  );
};

export default UserManagement;