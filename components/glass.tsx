import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

/**
 * ───────────────────────────────────────────────────────────────────────────
 *  LIQUID GLASS — token bersama
 *
 *  Kaca cair yang terasa "hidup" butuh 4 hal sekaligus:
 *   1. Latar yang berwarna di belakangnya (lihat <AmbientGlow />), kalau tidak
 *      blur hanya menghasilkan warna datar.
 *   2. Blur + saturasi + sedikit brightness pada apa pun yang ada di belakang.
 *   3. Kilau tepi (rim light): garis terang di sisi atas/kiri, redup di bawah.
 *   4. Sheen diagonal tipis (pantulan cahaya) di permukaan.
 *
 *  Di web, poin 3 dan 4 dibuat lewat `backgroundImage` berlapis supaya tidak
 *  tertimpa `boxShadow` dari createShadow(). Di native (tanpa backdrop blur)
 *  tampil semi-transparan + <GlassLayers /> bila dipasang.
 * ───────────────────────────────────────────────────────────────────────────
 */

const isWeb = Platform.OS === "web";

/** Lapisan kilau untuk web: rim atas, rim kiri, rim bawah redup, lalu sheen diagonal. */
const WEB_SHEEN = [
  "linear-gradient(to bottom, rgba(255,255,255,0.60) 0px, rgba(255,255,255,0) 1.5px)",
  "linear-gradient(to right, rgba(255,255,255,0.30) 0px, rgba(255,255,255,0) 1.5px)",
  "linear-gradient(to top, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0) 1.5px)",
  "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.02) 58%, rgba(150,165,255,0.12) 100%)",
].join(", ");

const WEB_BLUR = "blur(26px) saturate(185%) brightness(1.08)";
const WEB_BLUR_SOFT = "blur(20px) saturate(185%) brightness(1.06)";

/** Warna isi kaca: tint biru-keperakan yang sangat tipis (bukan hitam pekat). */
export const GLASS_BG = "rgba(150,165,215,0.11)";

/** Blur latar + sheen + rim, khusus web (di native kosong). Dipakai bersama GLASS_BG. */
export const glassWeb: any = isWeb
  ? {
      backdropFilter: WEB_BLUR,
      WebkitBackdropFilter: WEB_BLUR,
      backgroundImage: WEB_SHEEN,
    }
  : {};

/** Permukaan kaca utama: kartu, panel, dock. */
export const glassSurface: ViewStyle = {
  overflow: "hidden",
  backgroundColor: GLASS_BG,
  borderWidth: StyleSheet.hairlineWidth * 2,
  borderColor: "rgba(255,255,255,0.24)",
  ...(isWeb
    ? ({
        backdropFilter: WEB_BLUR,
        WebkitBackdropFilter: WEB_BLUR,
        backgroundImage: WEB_SHEEN,
      } as any)
    : {}),
};

/** Tombol/pil kecil kaca (mis. "Lihat Semua", ikon bulat): sedikit lebih terang dari permukaan. */
export const glassPill: ViewStyle = {
  overflow: "hidden",
  backgroundColor: "rgba(255,255,255,0.10)",
  borderWidth: StyleSheet.hairlineWidth * 2,
  borderColor: "rgba(255,255,255,0.30)",
  ...(isWeb
    ? ({
        backdropFilter: WEB_BLUR_SOFT,
        WebkitBackdropFilter: WEB_BLUR_SOFT,
        backgroundImage: WEB_SHEEN,
      } as any)
    : {}),
};

/**
 * Lapisan pantulan cahaya + garis kilau tipis. Taruh sebagai anak pertama view glass.
 * Wajib untuk native (tidak punya backgroundImage); di web menambah kilau ekstra.
 */
export function GlassLayers({ inset = 16 }: { inset?: number }) {
  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0.20)", "rgba(255,255,255,0.04)", "rgba(130,150,255,0.10)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* kilau tajam sisi atas */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.75)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ position: "absolute", top: 0, left: inset, right: inset, height: 1 }}
      />
      {/* pantulan redup sisi bawah */}
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.18)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ position: "absolute", bottom: 0, left: inset, right: inset, height: 1 }}
      />
    </>
  );
}

/** Blob warna lembut untuk web: radial-gradient murah, tanpa filter blur yang berat di HP. */
function Blob({
  color,
  size,
  style,
}: {
  color: string;
  size: number;
  style: ViewStyle;
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          ...({
            backgroundImage: `radial-gradient(circle at center, ${color} 0%, rgba(0,0,0,0) 68%)`,
          } as any),
        },
        style,
      ]}
    />
  );
}

/**
 * Latar ambient layar penuh: navy gelap dengan blob warna (indigo, violet, cyan, pink)
 * di belakang. Blob inilah yang dibiaskan oleh kaca; tanpa ini kaca tampak datar.
 */
export function AmbientGlow() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <LinearGradient
        pointerEvents="none"
        colors={["#161B3A", "#101530", "#0D1124", "#0B0E17"]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {isWeb ? (
        <>
          <Blob color="rgba(99,102,241,0.55)" size={520} style={{ top: -140, left: -160 }} />
          <Blob color="rgba(168,85,247,0.42)" size={460} style={{ top: "18%" as any, right: -190 }} />
          <Blob color="rgba(56,189,248,0.30)" size={440} style={{ top: "46%" as any, left: -200 }} />
          <Blob color="rgba(236,72,153,0.34)" size={500} style={{ bottom: -190, right: -150 }} />
          <Blob color="rgba(99,102,241,0.34)" size={420} style={{ bottom: -120, left: -120 }} />
        </>
      ) : (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(99,102,241,0.34)", "rgba(99,102,241,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.7, y: 0.4 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(168,85,247,0.30)", "rgba(168,85,247,0)"]}
            start={{ x: 1, y: 0.15 }}
            end={{ x: 0.25, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(236,72,153,0)", "rgba(236,72,153,0.26)"]}
            start={{ x: 0.2, y: 0.55 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(56,189,248,0)", "rgba(56,189,248,0.18)"]}
            start={{ x: 1, y: 0.5 }}
            end={{ x: 0, y: 0.95 }}
            style={StyleSheet.absoluteFill}
          />
        </>
      )}
    </View>
  );
}
