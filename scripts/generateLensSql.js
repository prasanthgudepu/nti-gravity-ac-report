import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = 'c:/Users/WIN/OneDrive/Desktop/lensData.json';
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

let sql = `
-- Create the lenses table
CREATE TABLE IF NOT EXISTS lenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  series_name TEXT NOT NULL UNIQUE,
  focal_lengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Set up Row Level Security (RLS)
ALTER TABLE lenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access on lenses" ON lenses FOR SELECT USING (true);
CREATE POLICY "Allow authenticated all access on lenses" ON lenses FOR ALL USING (auth.role() = 'authenticated');

-- Clean up any existing records to ensure fresh seed
TRUNCATE TABLE lenses;

-- Insert seed data
`;

for (const lens of data.cinema_lenses) {
    const seriesName = lens.manufacturer_series.replace(/'/g, "''");

    // Format focal lengths to have 'mm' if they don't
    const focalLengths = (lens.focal_lengths_mm || []).map(fl => {
        let str = String(fl).trim();
        if (!str.toLowerCase().endsWith('mm')) {
            str += 'mm';
        }
        return str;
    });

    const metadata = { ...lens };
    delete metadata.manufacturer_series;
    delete metadata.focal_lengths_mm;

    const focalLengthsJson = JSON.stringify(focalLengths).replace(/'/g, "''");
    const metadataJson = JSON.stringify(metadata).replace(/'/g, "''");

    sql += `INSERT INTO lenses (series_name, focal_lengths, metadata) VALUES ('${seriesName}', '${focalLengthsJson}'::jsonb, '${metadataJson}'::jsonb) ON CONFLICT (series_name) DO UPDATE SET focal_lengths = EXCLUDED.focal_lengths, metadata = EXCLUDED.metadata;\n`;
}

fs.writeFileSync(path.join(__dirname, '../db/init_lenses.sql'), sql);
console.log('SQL file generated at db/init_lenses.sql');
