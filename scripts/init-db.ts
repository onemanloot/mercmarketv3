import { getDb } from '../src/lib/db';
import { seedDemoData } from '../src/lib/seed';

const db = getDb();
seedDemoData(db);

console.log('MercNet database initialized and seeded.');
console.log('Database path:', process.env.DATABASE_PATH || (process.env.VERCEL === '1' ? '/tmp/mercnet.sqlite' : './data/mercnet.sqlite'));
console.log('Demo admin code:', process.env.ADMIN_CODE || 'mercnet-admin');
