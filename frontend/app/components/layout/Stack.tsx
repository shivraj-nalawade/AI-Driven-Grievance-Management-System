import type { FC, ReactNode } from "react";

interface StackProps {
  children: ReactNode;
  className?: string;
  spacing?: "xs" | "sm" | "md" | "lg" | "xl";
  divider?: boolean;
}

const spacingClasses = {
  xs: "space-y-1",
  sm: "space-y-2",
  md: "space-y-4",
  lg: "space-y-6",
  xl: "space-y-8",
};

const Stack: FC<StackProps> = ({
  children,
  className = "",
  spacing = "md",
  divider = false,
}) => {
  return (
    <div
      className={`
        flex flex-col
        ${spacingClasses[spacing]}
        ${divider ? "divide-y divide-gray-200 dark:divide-gray-800" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Stack };
export type { StackProps };
