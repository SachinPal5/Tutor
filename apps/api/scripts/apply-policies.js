const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

(async () => {
  try {
    const policiesDir = path.join(__dirname, '../../../supabase/policies');
    const files = fs.readdirSync(policiesDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    console.log(`\nApplying ${files.length} Supabase policy files...\n`);

    for (const file of files) {
      const sql = fs.readFileSync(path.join(policiesDir, file), 'utf8');
      console.log(`Running: ${file}`);
      try {
        await pool.query(sql);
        console.log('  ✅ Success\n');
      } catch (err) {
        const msg = err.message || '';
        if (msg.includes('already exists')) {
          console.log('  ⚠️ Skipped (policy already exists)\n');
        } else if (msg.includes('relation') && msg.includes('does not exist')) {
          console.log('  ⚠️ Skipped (target table does not exist yet)\n');
        } else {
          console.error(`  ❌ Error: ${msg}\n`);
        }
      }
    }

    console.log('Policy application complete.');
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
