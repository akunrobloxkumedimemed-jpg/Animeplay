import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { AppIcon } from "@/components/app-icon";
import { Image } from "expo-image";
import { useQuery } from "@tanstack/react-query";
import { hapticLight } from "@/lib/haptics";
import {
  formatCharisma,
  getUserGiftSummary,
  PROFILE_GIFTS_CATALOG,
  UNIVERSAL_DEFAULT_GIFT_ICON,
} from "@/lib/profile-gifts-service";

export interface ProfileGiftShowcaseProps {
  userId?: string | null;
  userName?: string;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
}

/**
 * Komponen Showcase Gift di Samping Kiri Profil (Mobile Legends Style)
 * Menampilkan ikon/gambar gift kustom murni:
 * - Jika belum memiliki/menerima gift: Menggunakan icon universal default (ehbjmsh9.png)
 * - Jika sudah memiliki/menerima gift: Menampilkan gift yang dipasang (equipped) atau top gift
 * - Tanpa background / lingkaran belakang
 * - Tanpa animasi ngambang-ngambang (posisi diam dan stabil)
 * - Sentuhan responsif 100% di Android & iOS tanpa nesting View bermasalah
 */
export const ProfileGiftShowcase = React.memo(function ProfileGiftShowcase({
  userId,
  userName,
  style,
  onPress,
}: ProfileGiftShowcaseProps) {
  // Query total charisma & top gift yang diterima pengguna
  const { data: giftSummary, isLoading } = useQuery({
    queryKey: ["profile-gift-summary", userId],
    queryFn: () => (userId ? getUserGiftSummary(userId) : null),
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    enabled: Boolean(userId),
  });

  // Tentukan gift mana yang ditampilkan:
  // 1. Gift yang dipilih/dipasang sendiri (equipped) jika pengguna memilikinya
  // 2. Atau gift dengan perolehan terbanyak (top gift) jika ada
  // 3. Jika belum pernah menerima gift sama sekali: tampilkan UNIVERSAL_DEFAULT_GIFT_ICON
  const displayImage = useMemo(() => {
    if (!giftSummary || giftSummary.totalGiftsCount === 0) {
      return UNIVERSAL_DEFAULT_GIFT_ICON;
    }
    const equippedId = giftSummary.equippedGiftId;
    const equippedCount = equippedId ? (giftSummary.giftCounts?.[equippedId] || 0) : 0;

    let targetGift = null;
    if (equippedId && equippedCount > 0) {
      targetGift = PROFILE_GIFTS_CATALOG.find((g) => g.id === equippedId);
    } else if (giftSummary.topGifts?.[0]?.giftId) {
      targetGift = PROFILE_GIFTS_CATALOG.find((g) => g.id === giftSummary.topGifts[0].giftId);
    }

    return targetGift?.imageUrl || UNIVERSAL_DEFAULT_GIFT_ICON;
  }, [giftSummary]);

  // Kalau gambar gift gagal dimuat (link mati/diblokir), tampilkan ikon gift bawaan
  const [imgFailed, setImgFailed] = useState(false);
  const totalCharisma = giftSummary?.totalCharisma ?? 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Kirim atau Lihat Gift Profil untuk ${userName || "Pengguna"}`}
      onPress={() => {
        hapticLight();
        onPress();
      }}
      style={({ pressed }) => [
        styles.container,
        style,
        pressed && styles.containerPressed,
        Platform.OS === "web" && ({ cursor: "pointer" } as any),
      ]}
      hitSlop={16}
    >
      {isLoading && !giftSummary ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color="#38BDF8" />
        </View>
      ) : imgFailed ? (
        <View style={styles.loadingWrap}>
          <AppIcon name="gift" size={34} color="#F472B6" />
        </View>
      ) : (
        <Image
          source={{ uri: displayImage }}
          style={styles.giftImg}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={150}
          onError={() => setImgFailed(true)}
        />
      )}
      {/* Total Charisma yang diterima */}
      <View style={styles.charismaPill}>
        <AppIcon name="star-four-points" size={10} color="#FBBF24" />
        <Text style={styles.charismaText} numberOfLines={1}>
          {formatCharisma(totalCharisma)}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  containerPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.92 }],
  },
  loadingWrap: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  giftImg: {
    width: 48,
    height: 48,
  },
  charismaPill: {
    position: "absolute",
    top: 50,
    minWidth: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: "rgba(15, 20, 48, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.35)",
  },
  charismaText: {
    fontFamily: "Nunito-Black",
    fontSize: 10.5,
    color: "#FDE68A",
  },
});
