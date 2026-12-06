import { memo, useEffect, useState } from "react";
import { router, useNavigation } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { AppIcon } from "@/components/app-icon";
import { BorderAvatar } from "@/components/border-avatar";
import { LevelProgressModal } from "@/components/level-progress-modal";
import { UserVerificationBadge } from "@/components/user-verification-badge";
import { isSpecialRole } from "@/lib/admin-service";
import { avatarUrl, isDefaultAvatar } from "@/lib/aniraku-avatars";
import { getEquippedBorderId, subscribeEquippedBorder } from "@/lib/avatar-borders";
import { hapticLight } from "@/lib/haptics";
import { createShadow, createTextShadow } from "@/lib/shadow-style";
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
  const ratio = Math.min(1, Math.max(0, info.xpIntoCurrentLevel / (info.xpForThisLevel || 1)));

  const openProfile = () => {
    hapticLight();
    router.push((auth.user ? "/(tabs)/profile" : "/auth") as never);
  };

  return (
    <>
      <View style={styles.card}>
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0.18)", "rgba(255,255,255,0.03)", "rgba(120,140,255,0.08)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          pointerEvents="none"
          colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.7)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.specular}
        />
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
              avatarSize={60}
            />
          </Pressable>

          <View style={styles.meta}>
            <Pressable onPress={openProfile} style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {displayName}
              </Text>
              {userTag ? <Text style={styles.tag}>{userTag}</Text> : null}
              <UserVerificationBadge role={auth.profile?.role} isVip={auth.profile?.is_vip} size={20} />
            </Pressable>

            <View style={styles.pillRow}>
              {isSpecial ? (
                <LinearGradient
                  colors={["#F6D365", "#D99A1E"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.admPill}
                >
                  <AppIcon name="shield-crown" size={11} color="#3B2A06" />
                  <Text style={styles.admText}>ADM</Text>
                </LinearGradient>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Lihat progres level (Lvl ${level})`}
                onPress={() => {
                  hapticLight();
                  setShowLevelModal(true);
                }}
                style={({ pressed }) => [styles.levelPill, pressed && styles.pressed]}
              >
                <AppIcon name="crown" size={14} color="#F5B82E" />
                <Text style={styles.levelText}>{isSpecial ? "Lvl. ?" : `Lvl. ${level}`}</Text>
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
            <AppIcon name="bell-outline" size={26} color="#FFFFFF" />
            {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>

        <View style={styles.expRow}>
          <Text style={styles.expLabel}>EXP</Text>
          <View style={styles.expTrack}>
            <LinearGradient
              colors={["#6B7A12", "#E4F08A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.expFill, { width: `${ratio * 100}%` }]}
            />
          </View>
          <Text style={styles.expValue}>
            {info.xpIntoCurrentLevel} / {info.xpForThisLevel}
          </Text>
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
    borderRadius: 30,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 15,
    gap: 15,
    overflow: "hidden",
    backgroundColor: "rgba(32,34,44,0.55)",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255,255,255,0.28)",
    ...(Platform.OS === "web"
      ? ({ backdropFilter: "blur(28px) saturate(170%)", WebkitBackdropFilter: "blur(28px) saturate(170%)" } as any)
      : {}),
    ...createShadow({ color: "#000000", opacity: 0.45, radius: 24, offset: { width: 0, height: 10 }, elevation: 10 }),
  },
  specular: { position: "absolute", top: 0, left: 24, right: 24, height: 1.5 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  topRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  meta: { flex: 1, gap: 8, minWidth: 0 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: {
    flexShrink: 1,
    fontFamily: "Nunito-Black",
    fontSize: 24,
    color: "#8F98FF",
    ...createTextShadow({ color: "rgba(124,134,255,0.55)", radius: 12, offset: { width: 0, height: 0 } }),
    letterSpacing: 0.2,
  },
  tag: { fontFamily: "Nunito-Bold", fontSize: 16, color: "#8E9099" },
  pillRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  admPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 26,
    paddingHorizontal: 9,
    borderRadius: 8,
  },
  admText: { fontFamily: "Nunito-Black", fontSize: 11, color: "#3B2A06", letterSpacing: 0.4 },
  levelPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.95)",
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  levelText: { fontFamily: "Nunito-Black", fontSize: 15, color: "#FFFFFF" },
  rolePill: {
    height: 30,
    paddingHorizontal: 14,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.28)",
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  rolePillGlow: {
    borderColor: "#5EC8FF",
    backgroundColor: "rgba(60,100,255,0.45)",
    ...createShadow({ color: "#38BDF8", opacity: 0.7, radius: 10, offset: { width: 0, height: 0 }, elevation: 6 }),
  },
  roleText: { fontFamily: "Nunito-Black", fontSize: 14, color: "#FFFFFF", letterSpacing: 0.6 },
  bellBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255,255,255,0.3)",
    ...(Platform.OS === "web" ? ({ cursor: "pointer", backdropFilter: "blur(16px)" } as any) : {}),
  },
  bellDot: {
    position: "absolute",
    top: 17,
    right: 18,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EF4444",
    borderWidth: 2,
    borderColor: "#2A2C36",
  },
  expRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  expLabel: { fontFamily: "Nunito-Black", fontSize: 15, color: "#8E9099", letterSpacing: 0.5 },
  expTrack: {
    flex: 1,
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: "rgba(255,255,255,0.18)",
  },
  expFill: {
    height: "100%",
    borderRadius: 6,
    ...createShadow({ color: "#E4F08A", opacity: 0.6, radius: 8, offset: { width: 0, height: 0 } }),
  },
  expValue: { fontFamily: "Nunito-Black", fontSize: 15, color: "#E5E7EB" },
});
