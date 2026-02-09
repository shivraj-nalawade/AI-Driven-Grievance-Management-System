import type { FC, ReactNode } from "react";

interface NavbarProps {
  children: ReactNode;
  className?: string;
  sticky?: boolean;
  transparent?: boolean;
}

const Navbar: FC<NavbarProps> = ({
  children,
  className = "",
  sticky = true,
  transparent = false,
}) => {
  return (
    <nav
      className={`
        ${sticky ? "sticky top-0 z-40" : ""}
        ${transparent ? "bg-transparent" : "bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800"}
        ${className}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </nav>
  );
};

interface NavbarMenuProps {
  children: ReactNode;
  className?: string;
  open?: boolean;
  mobile?: boolean;
}

const NavbarMenu: FC<NavbarMenuProps> = ({
  children,
  className = "",
  open = true,
  mobile = false,
}) => {
  return (
    <div
      className={`
        ${mobile ? "md:hidden" : "hidden md:block"}
        ${!open && mobile ? "hidden" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Navbar, NavbarMenu };
export type { NavbarProps, NavbarMenuProps };
