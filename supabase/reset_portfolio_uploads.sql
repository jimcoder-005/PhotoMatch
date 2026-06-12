-- Run this when you want to start fresh with portfolio/event galleries.
-- It clears:
-- 1. New shared backend images in public.portfolio_images
-- 2. Old legacy data-url assets in public.portfolio_assets
-- 3. Legacy portfolioCollections embedded in app_users.user_data
-- 4. Legacy portfolioCollections embedded in photographer_public_profiles.profile_data
--
-- IMPORTANT:
-- Supabase does not allow deleting storage.objects directly from SQL.
-- After running this SQL, manually empty the "portfolio-images" bucket from:
-- Supabase Dashboard -> Storage -> portfolio-images
-- This avoids orphaned files being left behind in Storage.

begin;

delete from public.portfolio_images;

delete from public.portfolio_assets;

update public.app_users
set
  user_data = jsonb_set(
    jsonb_set(
      coalesce(user_data, '{}'::jsonb),
      '{portfolioCollections}',
      '[]'::jsonb,
      true
    ),
    '{photographerProfile,portfolioCollections}',
    '[]'::jsonb,
    true
  ),
  updated_at = timezone('utc'::text, now())
where role = 'photographer';

update public.photographer_public_profiles
set
  profile_data = jsonb_set(
    coalesce(profile_data, '{}'::jsonb),
    '{portfolioCollections}',
    '[]'::jsonb,
    true
  ),
  updated_at = timezone('utc'::text, now());

commit;
