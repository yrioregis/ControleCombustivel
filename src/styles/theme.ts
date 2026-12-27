
export const colors = {
  primary: "#005A9E",
  primaryDark: "#003F70",
  primaryLight: "#E3F1FC",

  background: "#F8FAFC",
  surface: "#FFFFFF",

  textPrimary: "#1E293B",
  textSecondary: "#64748B",

  secondary: "#0F766E",

  success: "#15803D",
  error: "#BA1A1A",
  warning: "#D97706",

  border: "#E2E8F0",
  disabled: "#CBD5E1",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  xxxl: 32,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  title: 24,
  subtitle: 18,
  body: 14,
  caption: 12,
  value: 28,
} as const;
