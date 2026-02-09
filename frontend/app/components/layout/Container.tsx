import type { FC, ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

const sizeClasses = {
  sm: "max-w-2xl",
  md: "max-w-4xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  full: "max-w-full",
};

const Container: FC<ContainerProps> = ({
  children,
  className = "",
  size = "xl",
}) => {
  return (
    <div
      className={`
        mx-auto px-4 sm:px-6 lg:px-8
        ${sizeClasses[size]}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Container };
export type { ContainerProps };
