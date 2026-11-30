const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL no está definida');
const migrationsFolder = 'drizzle';

if (url.startsWith('pglite:')) {
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  await migrate(drizzle(url.slice('pglite:'.length)), { migrationsFolder });
} else {
  const { neon } = await import('@neondatabase/serverless');
  const { drizzle } = await import('drizzle-orm/neon-http');
  const { migrate } = await import('drizzle-orm/neon-http/migrator');
  await migrate(drizzle(neon(url)), { migrationsFolder });
}
console.log('Migraciones aplicadas');
