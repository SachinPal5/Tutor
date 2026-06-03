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
    const migrationsDir = path.join(__dirname, '../../../supabase/migrations');
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql') && f !== 'local_schema.sql')
      .sort();

    console.log(`\nApplying ${files.length} migration files...\n`);

    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      console.log(`Running: ${file}`);
      try {
        await pool.query(sql);
        console.log(`  ✅ Success\n`);
      } catch (err) {
        console.error(`  ❌ Error: ${err.message}\n`);
      }
    }

    console.log('Migrations complete. Running test-connection.js to verify...\n');
    await pool.query('SELECT 1');
    
    const result = await pool.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
    `);
    console.log(`Found ${result.rows.length} tables:`);
    result.rows.forEach(r => console.log(`  - ${r.tablename}`));

    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
})();
