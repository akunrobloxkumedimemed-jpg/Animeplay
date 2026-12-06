import { memo, useEffect, useState } from "react";
import { glassPill } from "@/components/glass";
import { router, useNavigation } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { AppIcon } from "@/components/app-icon";
import { BorderAvatar } from "@/components/border-avatar";
import { Image } from "expo-image";
import { LevelProgressModal, getTierForLevel } from "@/components/level-progress-modal";
import { UserVerificationBadge } from "@/components/user-verification-badge";
import { isSpecialRole } from "@/lib/admin-service";
import { avatarUrl, isDefaultAvatar } from "@/lib/aniraku-avatars";
import { getEquippedBorderId, subscribeEquippedBorder } from "@/lib/avatar-borders";
import { hapticLight } from "@/lib/haptics";
import { createShadow } from "@/lib/shadow-style";
import { getLevelProgressInfo } from "@/lib/user-level";
import { useAnirakuAuth } from "@/providers/auth-provider";

type Props = {
  unreadCount?: number;
  onPressBell: () => void;
};

/**
 * Kartu profil di bagian paling atas Home:
 * avatar + nama + #nomor + centang, pill (ADM / Level / Role), tombol lonceng,
 * dan bar EXP menuju level berikutnya.
 */
export const HomeProfileHeader = memo(function HomeProfileHeader({
  unreadCount = 0,
  onPressBell,
}: Props) {
  const auth = useAnirakuAuth();
  const navigation = useNavigation();
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [borderId, setBorderId] = useState<string | null>(
    auth.profile?.equipped_border || null
  );

  useEffect(() => {
    const sync = () => {
      getEquippedBorderId(auth.user?.id)
        .then((id) => setBorderId(id))
        .catch(() => {});
    };
    sync();
    const unsubFocus = navigation.addListener("focus" as any, sync);
    const unsubEquip = subscribeEquippedBorder((newId, targetUserId) => {
      if (!targetUserId || targetUserId === auth.user?.id) setBorderId(newId);
    });
    return () => {
      unsubFocus();
      unsubEquip();
    };
  }, [navigation, auth.user?.id]);

  const username = auth.profile?.username || auth.user?.email?.split("@")[0] || "Tamu";
  const displayName =
    auth.profile?.display_name ||
    auth.user?.user_metadata?.full_name ||
    auth.user?.user_metadata?.name ||
    username;

  const googleAvatar =
    auth.user?.user_metadata?.avatar_url || auth.user?.user_metadata?.picture || null;
  const rawAvatar =
    auth.profile?.avatar_url && !isDefaultAvatar(auth.profile.avatar_url)
      ? auth.profile.avatar_url
      : googleAvatar || auth.profile?.avatar_url;
  const avatar = rawAvatar ? avatarUrl(rawAvatar) : null;
  const initialLetter = (displayName || "N").trim().charAt(0).toUpperCase() || "N";

  const memberNumber = auth.profile?.member_number;
  const userTag = memberNumber ? `#${String(memberNumber).padStart(4, "0")}` : "";

  const role = auth.profile?.role || "Member";
  const isSpecial = isSpecialRole(role);

  const exp = Math.max(0, Number(auth.profile?.exp || 0));
  const info = getLevelProgressInfo(exp);
  const level = auth.profile?.level ?? info.level;

  const tierInfo = getTierForLevel(level, role);
  const activeTier = tierInfo.currentTier;

  const openProfile = () => {
    hapticLight();
    router.push((auth.user ? "/(tabs)/profile" : "/auth") as never);
  };

  return (
    <>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Buka profil"
            onPress={openProfile}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <BorderAvatar
              avatarUrl={avatar}
              fallbackText={initialLetter}
              borderId={borderId}
              avatarSize={52}
            />
          </Pressable>

          <View style={styles.meta}>
            <Pressable onPress={openProfile} style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {displayName}
              </Text>
              {userTag ? <Text style={styles.tag}>{userTag}</Text> : null}
              <UserVerificationBadge role={auth.profile?.role} isVip={auth.profile?.is_vip} size={16} />
            </Pressable>

            <View style={styles.pillRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Lihat progres level (Lvl ${level})`}
                onPress={() => {
                  hapticLight();
                  setShowLevelModal(true);
                }}
                style={({ pressed }) => [styles.levelPill, pressed && styles.pressed]}
              >
                {activeTier?.imageUrl ? (
                  <Image
                    source={{ uri: activeTier.imageUrl }}
                    style={styles.tierIcon}
                    contentFit="contain"
                    transition={150}
                    cachePolicy="memory-disk"
                  />
                ) : (
                  <Text style={styles.stoneIcon}>🪨</Text>
                )}
                <Text
                  style={[
                    styles.levelText,
                    tierInfo.isInfinity && { color: "#EF4444", fontSize: 12, fontFamily: "Nunito-Black" },
                  ]}
                >
                  {isSpecial ? "Admin ∞" : tierInfo.isInfinity ? "∞" : `Lvl. ${level}`}
                </Text>
              </Pressable>

              <View style={[styles.rolePill, isSpecial && styles.rolePillGlow]}>
                <Text style={[styles.roleText, !isSpecial && { color: "#CBD5E1" }]} numberOfLines={1}>
                  {String(role).toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifikasi dan Hadiah"
            onPress={() => {
              hapticLight();
              onPressBell();
            }}
            style={({ pressed }) => [styles.bellBtn, pressed && styles.pressed]}
          >
            <AppIcon name="bell-outline" size={22} color="#FFFFFF" />
            {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>
      </View>

      <LevelProgressModal
        visible={showLevelModal}
        onClose={() => setShowLevelModal(false)}
        userLevel={level}
        totalXP={exp}
        totalMinutesWatched={0}
        role={role}
      />
    </>
  );
});

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  meta: { flex: 1, gap: 6, minWidth: 0 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  name: {
    flexShrink: 1,
    fontFamily: "Nunito-Black",
    fontSize: 17,
    color: "#8F98FF",
  },
  tag: { fontFamily: "Nunito-Bold", fontSize: 12, color: "#8E9099" },
  pillRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  levelPill: {
    ...glassPill,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  tierIcon: { width: 15, height: 15 },
  stoneIcon: { fontSize: 10 },
  levelText: { fontFamily: "Nunito-Bold", fontSize: 11, color: "#94A3B8" },
  rolePill: {
    ...glassPill,
    height: 22,
    flexShrink: 1,
    minWidth: 0,
    paddingHorizontal: 9,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.25)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  rolePillGlow: {
    borderColor: "#5EC8FF",
    backgroundColor: "rgba(60,100,255,0.45)",
    ...createShadow({ color: "#38BDF8", opacity: 0.6, radius: 6, offset: { width: 0, height: 0 }, elevation: 4 }),
  },
  roleText: { fontFamily: "Nunito-Black", fontSize: 11, color: "#FFFFFF", letterSpacing: 0.4 },
  bellBtn: {
    ...glassPill,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255,255,255,0.25)",
    ...(Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {}),
  },
  bellDot: {
    position: "absolute",
    top: 11,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
    borderWidth: 1.5,
    borderColor: "#2A2C36",
  },
});
