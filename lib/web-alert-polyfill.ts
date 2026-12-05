import { Alert, Platform } from "react-native";

/**
 * react-native-web tidak mengimplementasikan Alert.alert (fungsinya kosong), sehingga di versi web
 * semua pesan error, konfirmasi beli/hapus, dsb. tidak pernah muncul. Penambal ini memakai
 * window.alert / window.confirm sebagai gantinya dan tetap menjalankan onPress tombol yang dipilih.
 */
if (Platform.OS === "web" && typeof window !== "undefined") {
  (Alert as any).alert = (
    title?: string,
    message?: string,
    buttons?: Array<{ text?: string; style?: string; onPress?: (value?: string) => void }>,
  ) => {
    const text = [title, message].filter(Boolean).join("\n\n");
    const list = Array.isArray(buttons) ? buttons : [];

    if (list.length <= 1) {
      window.alert(text);
      list[0]?.onPress?.();
      return;
    }

    // Dua tombol atau lebih: pakai dialog konfirmasi. OK = tombol aksi, Batal = tombol cancel.
    const cancel = list.find((b) => b.style === "cancel");
    const action = list.find((b) => b !== cancel) ?? list[list.length - 1];
    if (window.confirm(text)) action?.onPress?.();
    else cancel?.onPress?.();
  };
}

export {};
