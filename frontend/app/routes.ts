import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  route("login", "pages/Login.tsx"),
  layout("components/Layout.tsx", [
    index("routes/home.tsx"),
    route("lodge", "pages/GrievanceForm.tsx"),
    route("departments", "pages/Departments.tsx"),
    route("faq", "pages/FAQ.tsx"),
    route("officer", "pages/OfficerDashboard.tsx"),
  ]),
  route("*", "pages/NotFound.tsx"),
] satisfies RouteConfig;

