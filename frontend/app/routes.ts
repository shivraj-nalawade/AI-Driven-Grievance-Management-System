import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  route("login", "pages/Login.tsx"),
  layout("components/Layout.tsx", [
    index("routes/home.tsx"),
    route("admin", "pages/AdminHub.tsx"),
    route("admin-dashboard", "pages/AdminDashboard.tsx"),
    route("lodge", "pages/GrievanceForm.tsx"),
    route("departments", "pages/Departments.tsx"),
    route("department-management", "pages/DepartmentManagement.tsx"),
    route("user-management", "pages/UserManagement.tsx"),
    route("faq", "pages/FAQ.tsx"),
    route("officer", "pages/OfficerDashboard.tsx"),
    route("officer/grievance/:id", "routes/officer/grievance.[id].tsx"),
    route("track", "pages/TrackStatus.tsx"),
    route("feedback", "pages/FeedbackPage.tsx"),
  ]),
  route("*", "pages/NotFound.tsx"),
] satisfies RouteConfig;