import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const prisma = new PrismaClient();
  try {
    console.log('Connecting to database...');
    const sqlPath = path.join(__dirname, '../prisma/migrations/add_meta_pixels_and_order_tracking.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Executing migration script...');
    // Split statements by semicolon and execute each
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const statement of statements) {
      console.log(`Running: ${statement.substring(0, 60)}...`);
      await prisma.$executeRawUnsafe(statement);
    }

    console.log(' Migration completed successfully!');

    // Verify meta_pixels table exists
    const count = await prisma.metaPixel.count();
    console.log(`Verified table public.meta_pixels exists. Current row count: ${count}`);
  } catch (err: any) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
