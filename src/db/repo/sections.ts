import { eq } from 'drizzle-orm';
import { documentosLectura, sectionSchemas, type SectionData, type SectionKey } from '../../lib/schemas';
import type { Db } from '../client';
import { sections } from '../schema';

export async function getSection<K extends SectionKey>(db: Db, key: K): Promise<SectionData<K> | null> {
  const [row] = await db.select().from(sections).where(eq(sections.key, key));
  if (!row) return null;
  return (key === 'documentos' ? documentosLectura : sectionSchemas[key]).parse(row.data) as SectionData<K>;
}

export async function saveSection<K extends SectionKey>(db: Db, key: K, data: unknown): Promise<SectionData<K>> {
  const parsed = sectionSchemas[key].parse(data) as SectionData<K>;
  await db
    .insert(sections)
    .values({ key, data: parsed })
    .onConflictDoUpdate({ target: sections.key, set: { data: parsed, updatedAt: new Date() } });
  return parsed;
}
