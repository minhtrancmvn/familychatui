// Generated from design/tokens.json by scripts/build-tokens.mjs. Do not edit.
// Web (React, Next.js): typed token values for code that cannot use the CSS variables (tokens.css), e.g. charts,
// canvas or email. In components prefer the CSS variables or the Tailwind theme (tailwind.css).
// Sizes are px numbers; typography objects can be spread into a React style ({ ...typography.bodyNormal }).
export const colors = {
  bg: "#FFFFFF",
  sidebar: "#F6F6F8",
  surface: "#FFFFFF",
  surface2: "#F1F1F4",
  surface3: "#E7E7EC",
  border: "#E4E4EA",
  text: "#1A1A1F",
  muted: "#6B6B78",
  accent: "#FF5500",
  accentHover: "#E84D00",
  accentStrong: "#D04400",
  accentStrongHover: "#B83D00",
  accentSoft: "#FFF1E8",
  accentText: "#B83D00",
  accentFg: "#FFFFFF",
  bubbleUser: "#D04400",
  bubbleUserFg: "#FFFFFF",
  bubbleBot: "#F1F1F4",
  danger: "#DC2626",
  chart: "#FF5500",
  overlay: "#0F0F1473",
  darkBg: "#131317",
  darkSidebar: "#18181D",
  darkSurface: "#1D1D23",
  darkSurface2: "#25252C",
  darkSurface3: "#30303A",
  darkBorder: "#2E2E37",
  darkText: "#ECECF1",
  darkMuted: "#9B9BAB",
  darkAccent: "#FF5500",
  darkAccentHover: "#FF6A1F",
  darkAccentStrong: "#D04400",
  darkAccentStrongHover: "#B83D00",
  darkAccentSoft: "#3A1C0C",
  darkAccentText: "#FF9A66",
  darkAccentFg: "#FFFFFF",
  darkBubbleUser: "#D04400",
  darkBubbleUserFg: "#FFFFFF",
  darkBubbleBot: "#22222A",
  darkDanger: "#F05252",
  darkChart: "#F55200",
  darkOverlay: "#00000099",
  codeBg: "#0D1117",
  codeHeader: "#161B22",
  codeText: "#C9D1D9",
  codeMuted: "#9F9FA9",
  codeKeyword: "#FF7B72",
  codeString: "#A5D6FF",
  codeName: "#7EE787",
  codeAttribute: "#79C0FF",
  codeComment: "#8B949E",
  profileOrange: "#F97316",
  profilePink: "#EC4899",
  profileSky: "#0EA5E9",
  profileGreen: "#22C55E",
  profileViolet: "#8B5CF6",
  profileYellow: "#EAB308",
  profileRed: "#EF4444",
  profileTeal: "#14B8A6",
  tileLogo: "#FFFFFF",
  tileRing: "#0000001A",
  tileInitials: "#2563EB",
  photoBg: "#000000",
  photoText: "#FFFFFF",
  photoButton: "#FFFFFF1A",
  photoScrim: "#00000073",
  model3dLight: "#FF9A66",
  model3dNormal: "#FF7A33",
  model3dDark: "#D96020",
  model3dInk: "#5A1E00",
} as const

export const spacing = {
  unit1x: 4,
  unit2x: 8,
  unit3x: 12,
  unit4x: 16,
  unit5x: 20,
  unit6x: 24,
  unit8x: 32,
  unit10x: 40,
  unit12x: 48,
  tapPhone: 44,
  tapDesktop: 36,
  layoutHeader: 56,
  layoutSidebar: 288,
  layoutChat: 768,
  layoutSettings: 672,
  layoutExplore: 896,
  layoutDialog: 448,
} as const

export const radius = {
  tail: 6,
  small: 8,
  medium: 12,
  large: 16,
  bubble: 22,
  composer: 26,
  full: 9999,
} as const

export const shadows = {
  small: "0px 1px 3px 0px #0000001A, 0px 1px 2px -1px #0000001A",
  menu: "0px 10px 15px -3px #0000001A, 0px 4px 6px -4px #0000001A",
  picker: "0px 20px 25px -5px #0000001A, 0px 8px 10px -6px #0000001A",
  dialog: "0px 25px 50px -12px #00000040",
} as const

export const typography = {
  titleXl: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 36, lineHeight: "40px", letterSpacing: "-0.9px" },
  titleLg: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 30, lineHeight: "36px", letterSpacing: "-0.75px" },
  titleMd: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 24, lineHeight: "32px", letterSpacing: "-0.6px" },
  number: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 24, lineHeight: "32px", letterSpacing: "0px" },
  key: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 20, lineHeight: "28px", letterSpacing: "0px" },
  headingDialog: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 18, lineHeight: "28px", letterSpacing: "0px" },
  headingSection: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 16, lineHeight: "24px", letterSpacing: "0px" },
  headingBrand: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.4px" },
  leadRegular: { fontFamily: "Be Vietnam Pro", fontWeight: 400, fontSize: 16, lineHeight: "24px", letterSpacing: "0px" },
  leadMedium: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "0px" },
  messageRegular: { fontFamily: "Be Vietnam Pro", fontWeight: 400, fontSize: 15, lineHeight: "24px", letterSpacing: "0px" },
  messageStrong: { fontFamily: "Be Vietnam Pro", fontWeight: 700, fontSize: 15, lineHeight: "24px", letterSpacing: "0px" },
  messageHeading: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 18, lineHeight: "23px", letterSpacing: "0px" },
  labelRegular: { fontFamily: "Be Vietnam Pro", fontWeight: 400, fontSize: 14, lineHeight: "20px", letterSpacing: "0px" },
  labelMedium: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "0px" },
  labelSemibold: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 14, lineHeight: "20px", letterSpacing: "0px" },
  captionRegular: { fontFamily: "Be Vietnam Pro", fontWeight: 400, fontSize: 12, lineHeight: "16px", letterSpacing: "0px" },
  captionMedium: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "0px" },
  captionSemibold: { fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 12, lineHeight: "16px", letterSpacing: "0px" },
  codeBlock: { fontFamily: "Geist Mono", fontWeight: 400, fontSize: 13, lineHeight: "21px", letterSpacing: "0px" },
  codeInline: { fontFamily: "Geist Mono", fontWeight: 400, fontSize: 13, lineHeight: "24px", letterSpacing: "0px" },
  codeId: { fontFamily: "Geist Mono", fontWeight: 400, fontSize: 12, lineHeight: "16px", letterSpacing: "0px" },
  codePin: { fontFamily: "Geist Mono", fontWeight: 400, fontSize: 18, lineHeight: "28px", letterSpacing: "9px" },
} as const

export const fonts = {
  fontFamilyBody: "Be Vietnam Pro",
  fontFamilyMono: "Geist Mono",
} as const

export const durations = {
  fast: 150,
  panel: 200,
  shake: 450,
  spin: 1000,
  typing: 1200,
} as const

export const easings = {
  standard: [0.4, 0, 0.2, 1] as const,
  out: [0, 0, 0.2, 1] as const,
  inOut: [0.42, 0, 0.58, 1] as const,
  linear: [0, 0, 1, 1] as const,
} as const

export const motion = {
  /** Buttons shrink to 97% while pressed; background and text colour ease on hover. */
  press: { duration: 150, easing: [0.4, 0, 0.2, 1] as const, delay: 0, css: "150ms cubic-bezier(0.4, 0, 0.2, 1)" },
  /** The sidebar closes to zero width; the phone drawer slides in from the left while the overlay fades. */
  panel: { duration: 200, easing: [0, 0, 0.2, 1] as const, delay: 0, css: "200ms cubic-bezier(0, 0, 0.2, 1)" },
  /** The switch thumb slides and the track changes colour. */
  toggle: { duration: 200, easing: [0.4, 0, 0.2, 1] as const, delay: 0, css: "200ms cubic-bezier(0.4, 0, 0.2, 1)" },
  /** The four PIN dots shake sideways after a wrong PIN. */
  shake: { duration: 450, easing: [0.42, 0, 0.58, 1] as const, delay: 0, css: "450ms cubic-bezier(0.42, 0, 0.58, 1)" },
  /** Spinner: 2px ring, accent at the top. */
  spin: { duration: 1000, easing: [0, 0, 1, 1] as const, delay: 0, css: "1000ms cubic-bezier(0, 0, 1, 1)" },
  /** Three dots rise in turn (0, 150, 300 ms) until the first words arrive. */
  typing: { duration: 1200, easing: [0.42, 0, 0.58, 1] as const, delay: 0, css: "1200ms cubic-bezier(0.42, 0, 0.58, 1)" },
} as const
