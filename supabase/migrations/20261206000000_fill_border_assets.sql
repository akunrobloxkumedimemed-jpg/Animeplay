-- Isi asset_url untuk 35 border buatan kode (id sama dengan nama file: <id>.png)
-- 1) Upload semua file di folder borders/ ke bucket Supabase Storage PUBLIC bernama 'borders'
-- 2) Ganti base URL di bawah dengan URL project Supabase-mu, lalu jalankan di SQL Editor

WITH cfg AS (
  SELECT 'https://ISI_ID_PROJECTMU.supabase.co/storage/v1/object/public/borders'::text AS base
)
UPDATE public.avatar_borders_config b
SET asset_url   = cfg.base || '/' || b.id || '.png',
    inner_ratio = 0.74,
    is_released = TRUE,
    updated_at  = NOW()
FROM cfg
WHERE b.id IN (
  'epic_01',
  'epic_02',
  'epic_03',
  'epic_04',
  'epic_05',
  'epic_06',
  'epic_07',
  'epic_08',
  'epic_09',
  'legends_01',
  'legends_02',
  'legends_03',
  'legends_04',
  'legends_05',
  'legends_06',
  'legends_07',
  'mythic_01',
  'mythic_02',
  'mythic_03',
  'mythic_04',
  'mythic_05',
  'normal_01',
  'normal_02',
  'normal_03',
  'normal_04',
  'normal_05',
  'normal_06',
  'normal_07',
  'normal_08',
  'normal_09',
  'normal_10',
  'normal_11',
  'normal_12',
  'normal_13',
  'normal_14'
);

-- Cek hasil
SELECT rarity, count(*) FILTER (WHERE asset_url IS NOT NULL AND is_released) AS siap, count(*) AS total
FROM public.avatar_borders_config GROUP BY rarity;
