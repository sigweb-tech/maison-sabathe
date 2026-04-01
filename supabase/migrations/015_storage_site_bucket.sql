-- Migration 015 : création du bucket "site" dans Supabase Storage

-- Bucket public pour les images du site (histoire, partenaires, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'site',
  'site',
  true,
  5242880, -- 5 Mo
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Politique : lecture publique
CREATE POLICY "site_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'site');

-- Politique : écriture via service role uniquement
CREATE POLICY "site_service_insert"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'site');

CREATE POLICY "site_service_update"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'site');

CREATE POLICY "site_service_delete"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'site');
