import { Platform, StyleSheet, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import "@/lib/performance-mode";

/** Kilau tepi tipis (rim light) atas/kiri saja; warna & bentuk kaca tidak diubah. */
const WEB_RIM = [
  "linear-gradient(to bottom, rgba(255,255,255,0.32) 0px, rgba(255,255,255,0) 1.5px)",
  "linear-gradient(to right, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0) 1.5px)",
].join(", ");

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
        backgroundImage: WEB_RIM,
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
    ? { backdropFilter: "blur(18px) saturate(150%)", WebkitBackdropFilter: "blur(18px) saturate(150%)", backgroundImage: WEB_RIM }
    : {};

export const GLASS_BG = "rgba(34,38,54,0.55)";

/** Latar ambient layar penuh: gradasi halus dari biru-indigo ke navy gelap, tanpa potongan tajam. */
export function AmbientGlow() {
  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={["#1A2046", "#141A3E", "#111736", "#0F1430"]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(99,102,241,0.22)", "rgba(56,189,248,0.07)", "rgba(56,189,248,0)"]}
        locations={[0, 0.4, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
    </>
  );
}

/** Gaya tombol/pil kecil liquid glass (mis. "Lihat Semua"). */
export const glassPill: ViewStyle = {
  overflow: "hidden",
  backgroundColor: "rgba(255,255,255,0.10)",
  borderWidth: StyleSheet.hairlineWidth * 2,
  borderColor: "rgba(255,255,255,0.26)",
  ...(Platform.OS === "web"
    ? ({
        backdropFilter: "blur(16px) saturate(160%)",
        WebkitBackdropFilter: "blur(16px) saturate(160%)",
        backgroundImage: WEB_RIM,
      } as any)
    : {}),
};
