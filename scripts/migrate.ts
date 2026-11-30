import { migrateDb } from '../src/db/client';

await migrateDb();
console.log('Migraciones aplicadas');
