-- Wallpaper video (animasi) untuk gacha + 2 item Mythic.
-- Upload dulu 4 file di folder gacha-media ke bucket "gacha-media" (public), lalu jalankan file ini.

ALTER TABLE public.gacha_banners ADD COLUMN IF NOT EXISTS video_url TEXT;

INSERT INTO storage.buckets (id, name, public)
VALUES ('gacha-media', 'gacha-media', true)
ON CONFLICT (id) DO NOTHING;

-- 1) Pakai item Mythic lama (gambar kosong) kalau masih ada
UPDATE public.gacha_banners SET
  name = 'Celestial Seraph Requiem', anime = 'Original',
  image = 'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_celestial_seraph_requiem.jpg',
  video_url = 'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_celestial_seraph_requiem.mp4',
  updated_at = NOW()
WHERE name = 'Satoru Gojo Void';

-- 2) Kalau tidak ada, buat baru
INSERT INTO public.gacha_banners (id, name, anime, rarity, category, exp_bonus, image, video_url, color, is_active)
SELECT 'mythic_celestial_seraph_requiem', 'Celestial Seraph Requiem', 'Original', 'Mythic', 'Premium', 25,
  'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_celestial_seraph_requiem.jpg',
  'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_celestial_seraph_requiem.mp4',
  '#EC4899', true
WHERE NOT EXISTS (SELECT 1 FROM public.gacha_banners WHERE name = 'Celestial Seraph Requiem');

-- 3) Item Mythic kedua: pakai item lama 'Sung Jinwoo Arise' (gambar kosong) kalau masih ada
UPDATE public.gacha_banners SET
  name = 'Crimson Eden Elegy', anime = 'Original',
  image = 'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_crimson_eden_elegy.jpg',
  video_url = 'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_crimson_eden_elegy.mp4',
  updated_at = NOW()
WHERE name = 'Sung Jinwoo Arise';

INSERT INTO public.gacha_banners (id, name, anime, rarity, category, exp_bonus, image, video_url, color, is_active)
SELECT 'mythic_crimson_eden_elegy', 'Crimson Eden Elegy', 'Original', 'Mythic', 'Premium', 25,
  'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_crimson_eden_elegy.jpg',
  'https://sbjdrjaovcgvttfnpfsz.supabase.co/storage/v1/object/public/gacha-media/mythic_crimson_eden_elegy.mp4',
  '#EC4899', true
WHERE NOT EXISTS (SELECT 1 FROM public.gacha_banners WHERE name = 'Crimson Eden Elegy');
