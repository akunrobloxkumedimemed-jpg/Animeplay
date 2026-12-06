import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { isLiteMode } from "@/lib/performance-mode";
import { useScreenActive } from "@/lib/use-screen-active";

function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

const SPARKS = [
  { x: "10%", y: "14%", s: 3, alt: false },
  { x: "34%", y: "78%", s: 2, alt: true },
  { x: "58%", y: "10%", s: 2.5, alt: true },
  { x: "78%", y: "62%", s: 2, alt: false },
  { x: "92%", y: "24%", s: 3, alt: false },
];

/**
 * Lapisan warna untuk kartu leaderboard beranda: tint warna tema, aurora yang
 * bergeser pelan, garis aksen atas yang berdenyut, dan bintang kecil berkedip.
 * Taruh sebagai anak PERTAMA kartu (absolute, tidak menangkap sentuhan).
 * Satu loop saja per kartu; mati otomatis di Mode Hemat Performa.
 */
export const CardColorFx = React.memo(function CardColorFx({
  color,
  color2,
  radius = 20,
}: {
  color: string;
  color2?: string;
  radius?: number;
}) {
  const second = color2 ?? color;
  const screenActive = useScreenActive();
  const lite = isLiteMode() || !screenActive;
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (lite) return;
    const native = Platform.OS !== "web";
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
        Animated.timing(t, { toValue: 0, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [lite, t]);

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }]}
    >
      {/* tint warna tema */}
      <LinearGradient
        colors={[withAlpha(color, 0.38), withAlpha(color, 0.16), withAlpha(second, 0.26)]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {!lite && (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "-30%",
            width: "160%",
            transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-40, 40] }) }],
          }}
        >
          <LinearGradient
            colors={[withAlpha(color, 0), withAlpha(color, 0.4), withAlpha(second, 0.2), withAlpha(second, 0)]}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.8 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}

      {/* garis aksen atas */}
      <Animated.View
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, height: 2 },
          lite ? null : { opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
        ]}
      >
        <LinearGradient
          colors={["transparent", withAlpha(color, 0.95), "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {!lite &&
        SPARKS.map((sp, i) => (
          <Animated.View
            key={`s-${i}`}
            style={{
              position: "absolute",
              left: sp.x as any,
              top: sp.y as any,
              width: sp.s,
              height: sp.s,
              borderRadius: sp.s,
              backgroundColor: "#FFFFFF",
              opacity: t.interpolate({
                inputRange: [0, 1],
                outputRange: sp.alt ? [0.8, 0.1] : [0.1, 0.8],
              }),
            }}
          />
        ))}
    </View>
  );
});
