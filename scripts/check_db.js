import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load variables from ../.env when not already present in process.env
const loadEnv = () => {
  const envPath = path.join(__dirname, '../.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rawVal] = match;
    if (!process.env[key]) {
      process.env[key] = rawVal.replace(/^['"]|['"]$/g, '');
    }
  }
};

loadEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment or .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
  console.log(`Pinging Supabase at ${supabaseUrl} ...`);
  const start = Date.now();
  try {
    const { data, error, status } = await supabase.from('lenses').select('series_name').limit(1);
    const duration = Date.now() - start;

    if (error) {
      console.error(`Database check FAILED in ${duration}ms. Status: ${status}`);
      console.error('Error details:', error);
    } else {
      console.log(`Database is ACTIVE and reachable. Query succeeded in ${duration}ms.`);
      console.log(`Status: ${status}`);
      console.log('Sample Data:', data);
    }
  } catch (err) {
    console.error(`Network or fetch error after ${Date.now() - start}ms:`, err.message);
  }
}

checkDb();
