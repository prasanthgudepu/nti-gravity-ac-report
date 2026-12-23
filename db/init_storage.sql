-- Create the public bucket for shot reference photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('shot-photos', 'shot-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload photos inside their own user folder: {user_id}/{project_id}/{filename}
CREATE POLICY "Users can upload their own shot photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'shot-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access so img tags and PDFs can load photo URLs directly
CREATE POLICY "Public read access for shot photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'shot-photos');

-- Allow users to update their own photos
CREATE POLICY "Users can update their own shot photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'shot-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own photos
CREATE POLICY "Users can delete their own shot photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'shot-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
