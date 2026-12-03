import { getDb } from '../src/db/client';
import { runSeed } from '../src/db/seed';

await runSeed(getDb());
console.log('Seed aplicado');
