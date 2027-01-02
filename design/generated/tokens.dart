// Generated from design/tokens.json by scripts/build-tokens.mjs. Do not edit.
import 'package:flutter/animation.dart';
import 'package:flutter/painting.dart';

/// A named motion recipe: how long and with which curve (see FamilychatuiMotion).
class FamilychatuiTransition {
  const FamilychatuiTransition(this.duration, this.curve, {this.delay = Duration.zero});
  final Duration duration;
  final Curve curve;
  final Duration delay;
}

class FamilychatuiColors {
  FamilychatuiColors._();
  static const primaryLight = Color(0xFFE8EEFC);
  static const primaryLightActive = Color(0xFFC3D3F7);
  static const primaryNormal = Color(0xFF2F5BD3);
  static const primaryNormalHover = Color(0xFF2A52BE);
  static const primaryDark = Color(0xFF233F94);
  static const primaryDarker = Color(0xFF142456);
  static const secondaryLight = Color(0xFFE6F6F4);
  static const secondaryLightActive = Color(0xFFBFE8E3);
  static const secondaryNormal = Color(0xFF12A594);
  static const secondaryDark = Color(0xFF0C7468);
  static const textPlaceholder = Color(0xFFBABABA);
  static const textDisabled = Color(0xFF686868);
  static const textNormal = Color(0xFF202020);
  static const grey50 = Color(0xFFF4F6F8);
  static const grey100 = Color(0xFFE1E5E9);
  static const grey200 = Color(0xFFC8CFD6);
  static const grey300 = Color(0xFFAAB3BC);
  static const grey400 = Color(0xFF8C97A2);
  static const grey500 = Color(0xFF6F7B87);
  static const grey600 = Color(0xFF58646F);
  static const grey700 = Color(0xFF434D57);
  static const grey800 = Color(0xFF2F363D);
  static const grey900 = Color(0xFF1B2025);
  static const background50 = Color(0xFFFEFEFE);
  static const background100 = Color(0xFFFBFBFB);
  static const background200 = Color(0xFFF9F9F9);
  static const background300 = Color(0xFFF6F6F6);
  static const backgroundWhite = Color(0xFFFFFFFF);
  static const backgroundBlack = Color(0xFF000000);
  static const auxRed50 = Color(0xFFFEE6E6);
  static const auxRed500 = Color(0xFFF20202);
  static const auxRed600 = Color(0xFFDC0202);
  static const auxGreen50 = Color(0xFFE6FAEE);
  static const auxGreen500 = Color(0xFF00C853);
  static const auxGreen600 = Color(0xFF00B64C);
  static const auxYellow50 = Color(0xFFFFFCE8);
  static const auxYellow500 = Color(0xFFFFD500);
  static const auxYellow600 = Color(0xFFE8CC18);
  static const auxBlue50 = Color(0xFFE6F4FB);
  static const auxBlue500 = Color(0xFF0091D5);
  static const auxBlue600 = Color(0xFF0084C2);
}

class FamilychatuiSpacing {
  FamilychatuiSpacing._();
  static const double unit1x = 4;
  static const double unit2x = 8;
  static const double unit3x = 12;
  static const double unit4x = 16;
  static const double unit5x = 20;
  static const double unit6x = 24;
  static const double unit7x = 32;
  static const double unit8x = 40;
}

class FamilychatuiRadius {
  FamilychatuiRadius._();
  static const double small = 4;
  static const double medium = 12;
  static const double large = 20;
  static const double xlarge = 28;
}

class FamilychatuiShadows {
  FamilychatuiShadows._();
  static const icon = <BoxShadow>[
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 1), blurRadius: 3, spreadRadius: 0),
  ];
  static const dropdown = <BoxShadow>[
    BoxShadow(color: Color(0x14000000), offset: Offset(0, 4), blurRadius: 16, spreadRadius: 0),
  ];
  static const card = <BoxShadow>[
    BoxShadow(color: Color(0x14000000), offset: Offset(0, 1), blurRadius: 10, spreadRadius: 0),
    BoxShadow(color: Color(0x0F000000), offset: Offset(0, 4), blurRadius: 24, spreadRadius: 0),
  ];
  static const nav = <BoxShadow>[
    BoxShadow(color: Color(0x1F000000), offset: Offset(0, -2), blurRadius: 12, spreadRadius: 0),
  ];
  static const fab = <BoxShadow>[
    BoxShadow(color: Color(0x29000000), offset: Offset(0, 4), blurRadius: 12, spreadRadius: 0),
  ];
}

class FamilychatuiText {
  FamilychatuiText._();
  static const desktopHeadingH1 = TextStyle(fontFamily: 'Roboto', fontSize: 34, height: 1.1765, fontWeight: FontWeight.w700);
  static const desktopHeadingH2 = TextStyle(fontFamily: 'Roboto', fontSize: 28, height: 1.2143, fontWeight: FontWeight.w700);
  static const desktopHeadingH3 = TextStyle(fontFamily: 'Roboto', fontSize: 22, height: 1.1818, fontWeight: FontWeight.w700);
  static const desktopBodyNormalRegular = TextStyle(fontFamily: 'Roboto', fontSize: 16, height: 1.5, fontWeight: FontWeight.w400);
  static const desktopBodyNormalMedium = TextStyle(fontFamily: 'Roboto', fontSize: 16, height: 1.5, fontWeight: FontWeight.w500);
  static const desktopBodySmallRegular = TextStyle(fontFamily: 'Roboto', fontSize: 14, height: 1.4286, fontWeight: FontWeight.w400);
  static const desktopBodySmallMedium = TextStyle(fontFamily: 'Roboto', fontSize: 14, height: 1.4286, fontWeight: FontWeight.w500);
  static const mobileHeadingH1 = TextStyle(fontFamily: 'Roboto', fontSize: 28, height: 1.2143, fontWeight: FontWeight.w700);
  static const mobileHeadingH2 = TextStyle(fontFamily: 'Roboto', fontSize: 24, height: 1.1667, fontWeight: FontWeight.w700);
  static const mobileHeadingH3 = TextStyle(fontFamily: 'Roboto', fontSize: 22, height: 1.1818, fontWeight: FontWeight.w700);
  static const mobileBodyNormalRegular = TextStyle(fontFamily: 'Roboto', fontSize: 14, height: 1.2857, fontWeight: FontWeight.w400);
  static const mobileBodyNormalMedium = TextStyle(fontFamily: 'Roboto', fontSize: 14, height: 1.2857, fontWeight: FontWeight.w500);
  static const mobileBodySmallRegular = TextStyle(fontFamily: 'Roboto', fontSize: 12, height: 1.3333, fontWeight: FontWeight.w400);
  static const mobileBodySmallMedium = TextStyle(fontFamily: 'Roboto', fontSize: 12, height: 1.3333, fontWeight: FontWeight.w500);
}

class FamilychatuiFonts {
  FamilychatuiFonts._();
  static const fontFamilyBody = 'Roboto';
  static const fontFamilyDisplay = 'Roboto';
}

class FamilychatuiDurations {
  FamilychatuiDurations._();
  static const instant = Duration(milliseconds: 100);
  static const fast = Duration(milliseconds: 150);
  static const toggle = Duration(milliseconds: 200);
  static const normal = Duration(milliseconds: 250);
  static const slow = Duration(milliseconds: 400);
  static const loop = Duration(milliseconds: 800);
}

class FamilychatuiCurves {
  FamilychatuiCurves._();
  static const standard = Cubic(0.2, 0, 0, 1);
  static const enter = Cubic(0.05, 0.7, 0.1, 1);
  static const exit = Cubic(0.3, 0, 0.8, 0.15);
  static const linear = Cubic(0, 0, 1, 1);
}

class FamilychatuiMotion {
  FamilychatuiMotion._();
  /// Touch ripple: a circle grows from the touch point to cover the button / card / row and fades (Material ink). Flutter: InkWell / InkRipple (default splash).
  static const ripple = FamilychatuiTransition(FamilychatuiDurations.slow, FamilychatuiCurves.standard);
  /// State layer: the pressed (10%) or hovered (6%) overlay on buttons, cards and rows fades in and out. Flutter: InkWell highlightColor / overlayColor.
  static const state = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.standard);
  /// Input field: outline and label colour ease between enabled, focused and error; the dropdown caret turns when the list opens. Flutter: InputDecorator (animates by itself, 167 ms).
  static const focus = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.standard);
  /// Error or helper text under a field fades in and slides down 4px. Flutter: InputDecorator error text (fade + slide).
  static const fieldMessage = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.standard);
  /// Checkbox: the check mark draws; radio: the dot scales in; switch: the thumb slides and the track changes colour. Flutter: Checkbox / Radio / Switch (200 ms).
  static const toggle = FamilychatuiTransition(FamilychatuiDurations.toggle, FamilychatuiCurves.standard);
  /// Dialog: the backdrop fades in, the dialog scales from 96% and fades in. Flutter: showDialog with transitionDuration + ScaleTransition / FadeTransition.
  static const modalEnter = FamilychatuiTransition(FamilychatuiDurations.normal, FamilychatuiCurves.enter);
  /// Dialog closing: fades out.
  static const modalExit = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.exit);
  /// Bottom sheet: slides up from the bottom edge while the scrim fades in. Flutter: showModalBottomSheet (default sheet animation).
  static const sheetEnter = FamilychatuiTransition(FamilychatuiDurations.normal, FamilychatuiCurves.enter);
  /// Bottom sheet closing: slides down and the scrim fades out.
  static const sheetExit = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.exit);
  /// App menu: slides in from the left edge while the scrim fades in. Flutter: Scaffold.drawer / showGeneralDialog with a SlideTransition.
  static const drawerEnter = FamilychatuiTransition(FamilychatuiDurations.normal, FamilychatuiCurves.enter);
  /// App menu closing: slides out to the left and the scrim fades out.
  static const drawerExit = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.exit);
  /// Toast: slides down 8px and fades in. Flutter: SnackBar / custom overlay with SlideTransition.
  static const toastEnter = FamilychatuiTransition(FamilychatuiDurations.normal, FamilychatuiCurves.enter);
  /// Toast leaving: fades out.
  static const toastExit = FamilychatuiTransition(FamilychatuiDurations.fast, FamilychatuiCurves.exit);
  /// Content revealed by expanding (accordion rows, sections): fades in and slides down 4px. Flutter: AnimatedSize + FadeTransition.
  static const expand = FamilychatuiTransition(FamilychatuiDurations.normal, FamilychatuiCurves.enter);
  /// Loading spinner: one turn per loop, repeated. Flutter: RotationTransition with a repeating AnimationController.
  static const spin = FamilychatuiTransition(FamilychatuiDurations.loop, FamilychatuiCurves.linear);
}
