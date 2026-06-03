const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('\nSupabase environment verification\n-------------------------------');

const required = [
  { name: 'DATABASE_URL', desc: 'Postgres connection string (Session mode) e.g. postgresql://postgres:PASSWORD@host:5432/postgres' },
  { name: 'SUPABASE_URL', desc: 'Your Supabase project URL (https://xyz.supabase.co)' },
  { name: 'SUPABASE_SERVICE_KEY', desc: 'Service role key (keep secret)'
  },
];

let ok = true;
required.forEach(v => {
  const val = process.env[v.name];
  if (!val || /YOUR_|your_|replace_me|REPLACE/.test(val)) {
    ok = false;
    console.log(`❌ ${v.name}: missing or placeholder`);
    console.log(`   → ${v.desc}`);
  } else {
    const redacted = v.name === 'DATABASE_URL' ? val.replace(/:([^:@]+)@/, ':****@') : val.replace(/(?<=https?:\/\/)[^@\s]+/, '****');
    console.log(`✅ ${v.name}: ${redacted}`);
  }
});

if (!ok) {
  console.log('\nNext steps:');
  console.log('  1) Open apps/api/.env and paste the correct values from your Supabase project.');
  console.log('  2) Re-run this check:');
  console.log('     cd apps/api && node scripts/verify-supabase.js');
  console.log('  3) Run db diagnostic: node test-connection.js');
  process.exit(1);
}

console.log('\nAll required env vars look present. You can now run `node test-connection.js` to verify DB connectivity and tables.');
process.exit(0);
