// Generated from design/tokens.json by scripts/build-tokens.mjs. Do not edit.
// React Native: values in StyleSheet units (numbers are dp; lineHeight and letterSpacing in dp; fontWeight a string).
// Spread typography and shadows into a style: { ...typography.bodyNormal, ...shadows.card }. shadows are CSS box
// shadows (React Native 0.76+, New Architecture: every layer); legacyShadows are one layer with shadow* (iOS) and
// elevation (Android) for older versions. Fonts must be loaded under the same family names (expo-font or react-native.config.js). Motion: Animated.timing(v, { duration, delay,
// easing: Easing.bezier(...motion.x.easing) }).
export const colors = {
  primaryLight: "#E8EEFC",
  primaryLightActive: "#C3D3F7",
  primaryNormal: "#2F5BD3",
  primaryNormalHover: "#2A52BE",
  primaryDark: "#233F94",
  primaryDarker: "#142456",
  secondaryLight: "#E6F6F4",
  secondaryLightActive: "#BFE8E3",
  secondaryNormal: "#12A594",
  secondaryDark: "#0C7468",
  textPlaceholder: "#BABABA",
  textDisabled: "#686868",
  textNormal: "#202020",
  grey50: "#F4F6F8",
  grey100: "#E1E5E9",
  grey200: "#C8CFD6",
  grey300: "#AAB3BC",
  grey400: "#8C97A2",
  grey500: "#6F7B87",
  grey600: "#58646F",
  grey700: "#434D57",
  grey800: "#2F363D",
  grey900: "#1B2025",
  background50: "#FEFEFE",
  background100: "#FBFBFB",
  background200: "#F9F9F9",
  background300: "#F6F6F6",
  backgroundWhite: "#FFFFFF",
  backgroundBlack: "#000000",
  auxRed50: "#FEE6E6",
  auxRed500: "#F20202",
  auxRed600: "#DC0202",
  auxGreen50: "#E6FAEE",
  auxGreen500: "#00C853",
  auxGreen600: "#00B64C",
  auxYellow50: "#FFFCE8",
  auxYellow500: "#FFD500",
  auxYellow600: "#E8CC18",
  auxBlue50: "#E6F4FB",
  auxBlue500: "#0091D5",
  auxBlue600: "#0084C2",
} as const

export const spacing = {
  unit1x: 4,
  unit2x: 8,
  unit3x: 12,
  unit4x: 16,
  unit5x: 20,
  unit6x: 24,
  unit7x: 32,
  unit8x: 40,
} as const

export const radius = {
  small: 4,
  medium: 12,
  large: 20,
  xlarge: 28,
} as const

export const shadows = {
  icon: { boxShadow: "0px 1px 3px 0px #0000001A" },
  dropdown: { boxShadow: "0px 4px 16px 0px #00000014" },
  card: { boxShadow: "0px 1px 10px 0px #00000014, 0px 4px 24px 0px #0000000F" },
  nav: { boxShadow: "0px -2px 12px 0px #0000001F" },
  fab: { boxShadow: "0px 4px 12px 0px #00000029" },
} as const

export const legacyShadows = {
  icon: { shadowColor: "#000000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.102, shadowRadius: 1.5, elevation: 1 },
  dropdown: { shadowColor: "#000000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.078, shadowRadius: 8, elevation: 4 },
  card: { shadowColor: "#000000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.078, shadowRadius: 5, elevation: 3 },
  nav: { shadowColor: "#000000", shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.122, shadowRadius: 6, elevation: 3 },
  fab: { shadowColor: "#000000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.161, shadowRadius: 6, elevation: 3 },
} as const

export const typography = {
  desktopHeadingH1: { fontFamily: "Roboto", fontWeight: "700", fontSize: 34, lineHeight: 40, letterSpacing: 0 },
  desktopHeadingH2: { fontFamily: "Roboto", fontWeight: "700", fontSize: 28, lineHeight: 34, letterSpacing: 0 },
  desktopHeadingH3: { fontFamily: "Roboto", fontWeight: "700", fontSize: 22, lineHeight: 26, letterSpacing: 0 },
  desktopBodyNormalRegular: { fontFamily: "Roboto", fontWeight: "400", fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  desktopBodyNormalMedium: { fontFamily: "Roboto", fontWeight: "500", fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  desktopBodySmallRegular: { fontFamily: "Roboto", fontWeight: "400", fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  desktopBodySmallMedium: { fontFamily: "Roboto", fontWeight: "500", fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  mobileHeadingH1: { fontFamily: "Roboto", fontWeight: "700", fontSize: 28, lineHeight: 34, letterSpacing: 0 },
  mobileHeadingH2: { fontFamily: "Roboto", fontWeight: "700", fontSize: 24, lineHeight: 28, letterSpacing: 0 },
  mobileHeadingH3: { fontFamily: "Roboto", fontWeight: "700", fontSize: 22, lineHeight: 26, letterSpacing: 0 },
  mobileBodyNormalRegular: { fontFamily: "Roboto", fontWeight: "400", fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  mobileBodyNormalMedium: { fontFamily: "Roboto", fontWeight: "500", fontSize: 14, lineHeight: 18, letterSpacing: 0 },
  mobileBodySmallRegular: { fontFamily: "Roboto", fontWeight: "400", fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  mobileBodySmallMedium: { fontFamily: "Roboto", fontWeight: "500", fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const

export const fonts = {
  fontFamilyBody: "Roboto",
  fontFamilyDisplay: "Roboto",
} as const

export const durations = {
  instant: 100,
  fast: 150,
  toggle: 200,
  normal: 250,
  slow: 400,
  loop: 800,
} as const

export const easings = {
  standard: [0.2, 0, 0, 1] as const,
  enter: [0.05, 0.7, 0.1, 1] as const,
  exit: [0.3, 0, 0.8, 0.15] as const,
  linear: [0, 0, 1, 1] as const,
} as const

export const motion = {
  /** Touch ripple: a circle grows from the touch point to cover the button / card / row and fades (Material ink). Flutter: InkWell / InkRipple (default splash). Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  ripple: { duration: 400, easing: [0.2, 0, 0, 1] as const, delay: 0 },
  /** State layer: the pressed (10%) or hovered (6%) overlay on buttons, cards and rows fades in and out. Flutter: InkWell highlightColor / overlayColor. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  state: { duration: 150, easing: [0.2, 0, 0, 1] as const, delay: 0 },
  /** Input field: outline and label colour ease between enabled, focused and error; the dropdown caret turns when the list opens. Flutter: InputDecorator (animates by itself, 167 ms). Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  focus: { duration: 150, easing: [0.2, 0, 0, 1] as const, delay: 0 },
  /** Error or helper text under a field fades in and slides down 4px. Flutter: InputDecorator error text (fade + slide). Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  fieldMessage: { duration: 150, easing: [0.2, 0, 0, 1] as const, delay: 0 },
  /** Checkbox: the check mark draws; radio: the dot scales in; switch: the thumb slides and the track changes colour. Flutter: Checkbox / Radio / Switch (200 ms). Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  toggle: { duration: 200, easing: [0.2, 0, 0, 1] as const, delay: 0 },
  /** Dialog: the backdrop fades in, the dialog scales from 96% and fades in. Flutter: showDialog with transitionDuration + ScaleTransition / FadeTransition. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  modalEnter: { duration: 250, easing: [0.05, 0.7, 0.1, 1] as const, delay: 0 },
  /** Dialog closing: fades out. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  modalExit: { duration: 150, easing: [0.3, 0, 0.8, 0.15] as const, delay: 0 },
  /** Bottom sheet: slides up from the bottom edge while the scrim fades in. Flutter: showModalBottomSheet (default sheet animation). Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  sheetEnter: { duration: 250, easing: [0.05, 0.7, 0.1, 1] as const, delay: 0 },
  /** Bottom sheet closing: slides down and the scrim fades out. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  sheetExit: { duration: 150, easing: [0.3, 0, 0.8, 0.15] as const, delay: 0 },
  /** App menu: slides in from the left edge while the scrim fades in. Flutter: Scaffold.drawer / showGeneralDialog with a SlideTransition. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  drawerEnter: { duration: 250, easing: [0.05, 0.7, 0.1, 1] as const, delay: 0 },
  /** App menu closing: slides out to the left and the scrim fades out. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  drawerExit: { duration: 150, easing: [0.3, 0, 0.8, 0.15] as const, delay: 0 },
  /** Toast: slides down 8px and fades in. Flutter: SnackBar / custom overlay with SlideTransition. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  toastEnter: { duration: 250, easing: [0.05, 0.7, 0.1, 1] as const, delay: 0 },
  /** Toast leaving: fades out. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  toastExit: { duration: 150, easing: [0.3, 0, 0.8, 0.15] as const, delay: 0 },
  /** Content revealed by expanding (accordion rows, sections): fades in and slides down 4px. Flutter: AnimatedSize + FadeTransition. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  expand: { duration: 250, easing: [0.05, 0.7, 0.1, 1] as const, delay: 0 },
  /** Loading spinner: one turn per loop, repeated. Flutter: RotationTransition with a repeating AnimationController. Animated.timing(v, { toValue, duration, delay, easing: Easing.bezier(...easing) }) */
  spin: { duration: 800, easing: [0, 0, 1, 1] as const, delay: 0 },
} as const
