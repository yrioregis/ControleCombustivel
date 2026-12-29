

export const colors = {
  primary: "#005A9E",
  primaryDark: "#003F70",
  primaryLight: "#E3F1FC",

  background: "#F8FAFC",
  surface: "#FFFFFF",

  textPrimary: "#1E293B",
  textSecondary: "#64748B",

  secondary: "#0F766E",
  secondaryLight: "#CCFBF1",

  success: "#15803D",
  successLight: "#DCFCE7",
  successDark: "#166534",

  error: "#BA1A1A",
  errorLight: "#FEE2E2",
  errorDark: "#B91C1C",

  warning: "#D97706",
  warningLight: "#FEF3C7",
  warningDark: "#92400E",

  border: "#E2E8F0",
  borderLight: "#C5DFF3",
  disabled: "#CBD5E1",
} as const;


export const fontWeight = {
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

export const lineHeight = {
  tight: 18,
  normal: 20,
  relaxed: 22,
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
  highlight: 30,
  button: 16,
  buttonLarge: 15,
} as const;
