require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../lib/db');

async function seed() {
  const hash = await bcrypt.hash('Admin@123', 12);
  await db.query(
    `INSERT INTO public.users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    ['Admin User', 'admin@tuition.com', hash]
  );
  console.log('Seeded admin: admin@tuition.com / Admin@123');
  await db.end();
}

seed().catch(console.error);
