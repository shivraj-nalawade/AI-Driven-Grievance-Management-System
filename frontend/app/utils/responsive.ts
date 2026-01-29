// Responsive breakpoints
export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

// Media query helper
export const media = {
  xs: (styles: string) => `@media (min-width: ${breakpoints.xs}px) { ${styles} }`,
  sm: (styles: string) => `@media (min-width: ${breakpoints.sm}px) { ${styles} }`,
  md: (styles: string) => `@media (min-width: ${breakpoints.md}px) { ${styles} }`,
  lg: (styles: string) => `@media (min-width: ${breakpoints.lg}px) { ${styles} }`,
  xl: (styles: string) => `@media (min-width: ${breakpoints.xl}px) { ${styles} }`,
  "2xl": (styles: string) => `@media (min-width: ${breakpoints["2xl"]}px) { ${styles} }`,
} as const;

// Hook to detect screen size
import { useState, useEffect } from "react";

type Breakpoint = keyof typeof breakpoints;

export const useMediaQuery = (minWidth: number): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${minWidth}px)`);
    
    if (media.matches !== matches) {
      setMatches(media.matches);
    }

    const listener = () => setMatches(media.matches);
    media.addEventListener("change", listener);
    
    return () => media.removeEventListener("change", listener);
  }, [matches, minWidth]);

  return matches;
};

// Check if screen is mobile
export const useIsMobile = (): boolean => {
  return !useMediaQuery(breakpoints.md);
};

// Check if screen is tablet
export const useIsTablet = (): boolean => {
  const md = useMediaQuery(breakpoints.md);
  const lg = useMediaQuery(breakpoints.lg);
  return md && !lg;
};

// Check if screen is desktop
export const useIsDesktop = (): boolean => {
  return useMediaQuery(breakpoints.lg);
};

// Get current breakpoint
export const useBreakpoint = (): Breakpoint | null => {
  const is2xl = useMediaQuery(breakpoints["2xl"]);
  const isXl = useMediaQuery(breakpoints.xl);
  const isLg = useMediaQuery(breakpoints.lg);
  const isMd = useMediaQuery(breakpoints.md);
  const isSm = useMediaQuery(breakpoints.sm);

  if (is2xl) return "2xl";
  if (isXl) return "xl";
  if (isLg) return "lg";
  if (isMd) return "md";
  if (isSm) return "sm";
  return "xs";
};
