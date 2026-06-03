const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env
dotenv.config({ path: path.join(__dirname, '.env') });

console.log('===================================================');
console.log('  KGT Smart Learner — Database Connection Diagnostic');
console.log('===================================================');

const dbUrl = process.env.DATABASE_URL;

if (!dbUrl || dbUrl.includes('YOUR_PROJECT_ID') || dbUrl.includes('YOUR_DB_PASSWORD')) {
  console.error('❌ Error: DATABASE_URL is not configured in apps/api/.env');
  console.error('Please open apps/api/.env and replace placeholders with your actual Supabase database connection string.');
  process.exit(1);
}

console.log('Attempting to connect to database...');
console.log(`Connection URL: ${dbUrl.replace(/:([^:@]+)@/, ':****@')}`); // Hide password for security

const pool = new Pool({
  connectionString: dbUrl,
  ssl: {
    rejectUnauthorized: false // Required for Supabase connections
  },
  connectionTimeoutMillis: 5000 // 5 seconds timeout
});

pool.query('SELECT 1 as connection_test')
  .then(async () => {
    console.log('✅ Connection Successful! Connected to PostgreSQL database.');
    
    // Check tables to verify if migrations have been run
    console.log('\nChecking database tables...');
    try {
      const result = await pool.query(`
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        ORDER BY tablename;
      `);
      
      const tables = result.rows.map(row => row.tablename);
      console.log(`Found ${tables.length} tables:`);
      if (tables.length === 0) {
        console.log('⚠️ No tables found. You need to run migrations in Supabase SQL Editor!');
        console.log('Please open files from "supabase/migrations/" in your SQL editor and run them in order.');
      } else {
        tables.forEach(table => console.log(`  - ${table}`));
        
        // Check if users table exists and has any admin
        if (tables.includes('users')) {
          const userCheck = await pool.query("SELECT COUNT(*) FROM public.users WHERE role = 'admin'");
          const adminCount = parseInt(userCheck.rows[0].count, 10);
          console.log(`\nFound ${adminCount} admin user(s) in the database.`);
          if (adminCount === 0) {
            console.log('⚠️ Warning: No admin user found. You won\'t be able to log in.');
            console.log('Follow step 8 in WINDOWS_SETUP_AND_DEPLOY.md to insert the first admin user.');
          } else {
            console.log('✅ First Admin check: OK!');
          }
        }
      }
    } catch (err) {
      console.error('❌ Error querying database schema:', err.message);
    }
    
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('\n❌ Database Connection Failed!');
    console.error('Error Details:', err.message);
    console.log('\nTroubleshooting Checklist:');
    console.log('1. Check if the connection string in apps/api/.env is exactly correct.');
    console.log('2. Make sure you are using "Session mode" (port 5432) and NOT the Transaction Pooler.');
    console.log('3. Double-check your database password.');
    console.log('4. Ensure your internet connection is active and can reach Supabase.');
    
    await pool.end();
    process.exit(1);
  });
