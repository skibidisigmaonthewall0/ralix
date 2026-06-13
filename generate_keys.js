const fs = require('fs');
const path = require('path');

// Generate a clean cryptographic-like license key (XXXXX-XXXXX-XXXXX-XXXXX)
function generateKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid confusing chars like I, 1, O, 0
  let segments = [];
  for (let i = 0; i < 4; i++) {
    let segment = '';
    for (let j = 0; j < 5; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    segments.push(segment);
  }
  return segments.join('-');
}

const numKeys = 250;
const weeklyKeys = [];
const monthlyKeys = [];
const yearlyKeys = [];

for (let i = 0; i < numKeys; i++) {
  weeklyKeys.push(generateKey());
  monthlyKeys.push(generateKey());
  yearlyKeys.push(generateKey());
}

// 1. Write the flat keys list files for SellAuth
fs.writeFileSync(path.join(__dirname, 'weekly.txt'), weeklyKeys.join('\n'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'monthly.txt'), monthlyKeys.join('\n'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'yearly.txt'), yearlyKeys.join('\n'), 'utf8');

console.log('Successfully generated:');
console.log(' - 250 keys in weekly.txt');
console.log(' - 250 keys in monthly.txt');
console.log(' - 250 keys in yearly.txt');

// 2. Generate SQL setup query (DDL + Inserts for all 750 keys)
let sqlContent = `-- Create License Keys Table
CREATE TABLE IF NOT EXISTS public.license_keys (
    key TEXT PRIMARY KEY,
    duration TEXT DEFAULT '1_week' NOT NULL,
    is_activated BOOLEAN DEFAULT false NOT NULL,
    activated_at TIMESTAMP WITH TIME ZONE,
    activated_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);



-- Preload the weekly license keys
INSERT INTO public.license_keys (key, duration) VALUES
${weeklyKeys.map(key => `('${key}', '1_week')`).join(',\n')}
ON CONFLICT (key) DO NOTHING;

-- Preload the monthly license keys
INSERT INTO public.license_keys (key, duration) VALUES
${monthlyKeys.map(key => `('${key}', '1_month')`).join(',\n')}
ON CONFLICT (key) DO NOTHING;

-- Preload the yearly license keys
INSERT INTO public.license_keys (key, duration) VALUES
${yearlyKeys.map(key => `('${key}', '1_year')`).join(',\n')}
ON CONFLICT (key) DO NOTHING;
`;

fs.writeFileSync(path.join(__dirname, 'setup_database.sql'), sqlContent, 'utf8');
console.log('Successfully generated setup_database.sql containing DDL and preloaded data.');
