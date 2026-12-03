import { inArray } from 'drizzle-orm';
import type { Db } from './client';
import { saveGrado } from './repo/grados';
import { saveSection } from './repo/sections';
import { grados, sections } from './schema';
import { seedData } from './seed-data';
import type { SectionKey } from '../lib/schemas';

export async function runSeed(db: Db): Promise<void> {
  const keys = Object.keys(seedData.sections) as SectionKey[];
  const have = new Set((await db.select({ key: sections.key }).from(sections).where(inArray(sections.key, keys))).map((r) => r.key));
  for (const key of keys) if (!have.has(key)) await saveSection(db, key, seedData.sections[key]);

  const slugs = new Set((await db.select({ slug: grados.slug }).from(grados)).map((r) => r.slug));
  for (const g of seedData.grados) if (!slugs.has(g.slug)) await saveGrado(db, g);
}
