import type { Route } from "./+types/home";
import Home from "../pages/Home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Grievance Management System" },
    { name: "description", content: "Report civic issues and track grievances" },
  ];
}

export default function HomePage() {
  return <Home />;
}
