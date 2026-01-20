import type { FC } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

const Layout: FC = () => {
  return (
    <div className="bg-background-light dark:bg-background-dark text-[#111718] dark:text-white overflow-x-hidden min-h-screen flex flex-col font-body">
      <Header />

      <main className="flex-grow">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
