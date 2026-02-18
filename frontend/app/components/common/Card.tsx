import type { FC } from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  noPadding?: boolean;
}

const Card: FC<CardProps> = ({
  children,
  className = "",
  onClick,
  hoverable = false,
  noPadding = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white dark:bg-gray-900
        rounded-lg border border-gray-200 dark:border-gray-800
        shadow-sm
        transition-all duration-200
        ${noPadding ? "" : "p-6"}
        ${hoverable ? "hover:shadow-md hover:border-primary cursor-pointer" : ""}
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Card };
export type { CardProps };
