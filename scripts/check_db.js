import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Read from .env directly or hardcode
const supabaseUrl = 'https://ekdhwmgwxjccrkpwdiid.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrZGh3bWd3eGpjY3JrcHdkaWlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1OTYxOTgsImV4cCI6MjA4NjE3MjE5OH0.J4QFpPNXPYaHQPgW-I-xFatWDxU1bTxCBDFrpky3SNo';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
  console.log(`Pinging Supabase at ${supabaseUrl} ...`);
  const start = Date.now();
  try {
    const { data, error, status } = await supabase.from('lenses').select('series_name').limit(1);
    const duration = Date.now() - start;
    
    if (error) {
      console.error(`Database check FAILED in ${duration}ms. Status: ${status}`);
      console.error("Error details:", error);
    } else {
      console.log(`Database is ACTIVE and reachable. Query succeeded in ${duration}ms.`);
      console.log(`Status: ${status}`);
      console.log("Sample Data:", data);
    }
  } catch (err) {
    console.error(`Network or fetch error after ${Date.now() - start}ms:`, err.message);
  }
}

checkDb();
