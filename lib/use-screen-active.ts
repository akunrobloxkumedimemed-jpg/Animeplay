import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

/**
 * true hanya saat layar sedang fokus. Dipakai untuk menghentikan animasi loop di
 * layar yang tertutup (tab Beranda tetap ter-mount saat pindah ke Jadwal/Riwayat),
 * supaya perpindahan tab tidak berat.
 */
export function useScreenActive(): boolean {
  const [active, setActive] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      return () => setActive(false);
    }, [])
  );
  return active;
}
