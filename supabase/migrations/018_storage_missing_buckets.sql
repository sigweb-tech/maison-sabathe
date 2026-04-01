-- Migration 018 : création des buckets storage manquants + policies

DO $$
DECLARE
  b TEXT;
BEGIN
  FOREACH b IN ARRAY ARRAY['produits', 'categories', 'lots-perennes', 'lots-saisons', 'lots-flash']
  LOOP
    -- Créer le bucket s'il n'existe pas
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (b, b, true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
    ON CONFLICT (id) DO NOTHING;

    -- Lecture publique
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = b || '_public_read'
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON storage.objects FOR SELECT
        USING (bucket_id = %L)
      ', b || '_public_read', b);
    END IF;

    -- Insert service_role
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = b || '_service_insert'
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON storage.objects FOR INSERT
        TO service_role WITH CHECK (bucket_id = %L)
      ', b || '_service_insert', b);
    END IF;

    -- Update service_role
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = b || '_service_update'
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON storage.objects FOR UPDATE
        TO service_role USING (bucket_id = %L)
      ', b || '_service_update', b);
    END IF;

    -- Delete service_role
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = b || '_service_delete'
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON storage.objects FOR DELETE
        TO service_role USING (bucket_id = %L)
      ', b || '_service_delete', b);
    END IF;

  END LOOP;
END $$;
