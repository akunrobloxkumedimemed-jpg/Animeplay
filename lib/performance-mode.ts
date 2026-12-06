import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

/**
 * Mode Hemat Performa: mematikan blur kaca (backdrop-filter) dan animasi berat
 * supaya tidak lag di HP kelas menengah/bawah.
 *
 * - Web: sebuah <style> global menimpa semua backdrop-filter (termasuk yang inline),
 *   jadi efeknya langsung terasa tanpa restart.
 * - Semua platform: komponen beranimasi (mis. banner leaderboard) membaca isLiteMode().
 */
const KEY = "animeplay.perf.lite";
const STYLE_ID = "animeplay-lite-style";

let lite = false;
const listeners = new Set<(v: boolean) => void>();

function applyWebStyle(on: boolean) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const existing = document.getElementById(STYLE_ID);
  if (!on) {
    existing?.remove();
    return;
  }
  if (existing) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent =
    "*{-webkit-backdrop-filter:none !important;backdrop-filter:none !important;}";
  document.head.appendChild(el);
}

// Web: baca sinkron supaya efek langsung aktif sebelum layar pertama tampil.
if (Platform.OS === "web" && typeof window !== "undefined") {
  try {
    lite = window.localStorage.getItem(KEY) === "1";
  } catch {
    lite = false;
  }
  applyWebStyle(lite);
} else {
  void AsyncStorage.getItem(KEY)
    .then((v) => {
      if (v === "1") {
        lite = true;
        listeners.forEach((fn) => fn(true));
      }
    })
    .catch(() => {});
}

export function isLiteMode(): boolean {
  return lite;
}

export function setLiteMode(value: boolean) {
  lite = value;
  applyWebStyle(value);
  if (Platform.OS === "web" && typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, value ? "1" : "0");
    } catch {
      /* abaikan */
    }
  }
  void AsyncStorage.setItem(KEY, value ? "1" : "0").catch(() => {});
  listeners.forEach((fn) => fn(value));
}

export function subscribeLiteMode(fn: (v: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
