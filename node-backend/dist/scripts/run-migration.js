"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs = require("fs");
const path = require("path");
async function main() {
    const prisma = new client_1.PrismaClient();
    try {
        console.log('Connecting to database...');
        const sqlPath = path.join(__dirname, '../prisma/migrations/add_meta_pixels_and_order_tracking.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        console.log('Executing migration script...');
        const statements = sql
            .split(';')
            .map((s) => s.trim())
            .filter((s) => s.length > 0);
        for (const statement of statements) {
            console.log(`Running: ${statement.substring(0, 60)}...`);
            await prisma.$executeRawUnsafe(statement);
        }
        console.log(' Migration completed successfully!');
        const count = await prisma.metaPixel.count();
        console.log(`Verified table public.meta_pixels exists. Current row count: ${count}`);
    }
    catch (err) {
        console.error('Migration failed:', err.message);
        process.exit(1);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
//# sourceMappingURL=run-migration.js.map