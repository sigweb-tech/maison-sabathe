-- Migration 017 : policies sur les buckets storage existants

DO $$
DECLARE
  b TEXT;
BEGIN
  FOREACH b IN ARRAY ARRAY['produits', 'categories', 'lots-perennes', 'lots-saisons', 'lots-flash']
  LOOP
    -- Lecture publique
    EXECUTE format('
      CREATE POLICY %I ON storage.objects FOR SELECT
      USING (bucket_id = %L)
    ', b || '_public_read', b);

    -- Insert service_role
    EXECUTE format('
      CREATE POLICY %I ON storage.objects FOR INSERT
      TO service_role WITH CHECK (bucket_id = %L)
    ', b || '_service_insert', b);

    -- Update service_role
    EXECUTE format('
      CREATE POLICY %I ON storage.objects FOR UPDATE
      TO service_role USING (bucket_id = %L)
    ', b || '_service_update', b);

    -- Delete service_role
    EXECUTE format('
      CREATE POLICY %I ON storage.objects FOR DELETE
      TO service_role USING (bucket_id = %L)
    ', b || '_service_delete', b);
  END LOOP;
END $$;
