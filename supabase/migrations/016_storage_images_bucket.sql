-- Migration 016 : création du bucket "images" dans Supabase Storage

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'images',
  'images',
  true,
  5242880, -- 5 Mo
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Lecture publique
CREATE POLICY "images_public_read"
ON storage.objects FOR SELECT
USING (bucket_id = 'images');

-- Écriture via service role uniquement
CREATE POLICY "images_service_insert"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'images');

CREATE POLICY "images_service_update"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'images');

CREATE POLICY "images_service_delete"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'images');
