import type { FC, ReactNode } from "react";

interface FlexProps {
  children: ReactNode;
  className?: string;
  direction?: "row" | "col";
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  items?: "start" | "center" | "end" | "stretch" | "baseline";
  gap?: "sm" | "md" | "lg";
  wrap?: boolean;
  flex?: boolean;
}

const directionClasses = {
  row: "flex-row",
  col: "flex-col",
};

const justifyClasses = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

const itemsClasses = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const gapClasses = {
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
};

const Flex: FC<FlexProps> = ({
  children,
  className = "",
  direction = "row",
  justify = "start",
  items = "center",
  gap = "md",
  wrap = false,
  flex = true,
}) => {
  return (
    <div
      className={`
        ${flex ? "flex" : ""}
        ${directionClasses[direction]}
        ${justifyClasses[justify]}
        ${itemsClasses[items]}
        ${gapClasses[gap]}
        ${wrap ? "flex-wrap" : "flex-nowrap"}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export { Flex };
export type { FlexProps };
