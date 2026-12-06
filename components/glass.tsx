import { Platform, StyleSheet, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

/**
 * Gaya dasar liquid glass: latar tembus pandang + border putih tipis.
 * Di web ditambah blur latar sungguhan; di native tampil semi-transparan.
 */
export const glassSurface: ViewStyle = {
  overflow: "hidden",
  backgroundColor: "rgba(32,34,44,0.50)",
  borderWidth: StyleSheet.hairlineWidth * 2,
  borderColor: "rgba(255,255,255,0.20)",
  ...(Platform.OS === "web"
    ? ({
        backdropFilter: "blur(22px) saturate(160%)",
        WebkitBackdropFilter: "blur(22px) saturate(160%)",
      } as any)
    : {}),
};

/** Lapisan pantulan cahaya + garis kilau tipis. Taruh sebagai anak pertama view glass. */
export function GlassLayers({ inset = 16 }: { inset?: number }) {
  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0.16)", "rgba(255,255,255,0.03)", "rgba(120,140,255,0.07)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.6)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ position: "absolute", top: 0, left: inset, right: inset, height: 1 }}
      />
    </>
  );
}

/** Blur latar khusus web (di native diabaikan). Dipakai bersama warna GLASS_BG. */
export const glassWeb: any =
  Platform.OS === "web"
    ? { backdropFilter: "blur(18px) saturate(150%)", WebkitBackdropFilter: "blur(18px) saturate(150%)" }
    : {};

export const GLASS_BG = "rgba(34,38,54,0.55)";

/** Cahaya ambient lembut di belakang konten supaya kaca punya sesuatu untuk dibiaskan. */
export function AmbientGlow({ height = 420 }: { height?: number }) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={["rgba(99,102,241,0.26)", "rgba(56,189,248,0.09)", "rgba(11,14,23,0)"]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={{ position: "absolute", top: 0, left: 0, right: 0, height }}
    />
  );
}
