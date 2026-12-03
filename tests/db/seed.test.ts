import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../../src/db/client';
import { listGrados, saveGrado } from '../../src/db/repo/grados';
import { getSection, saveSection } from '../../src/db/repo/sections';
import { runSeed } from '../../src/db/seed';
import { sections } from '../../src/db/schema';
import { eq } from 'drizzle-orm';
import { sectionSchemas, type SectionKey } from '../../src/lib/schemas';
import { createTestDb } from '../helpers/db';

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

describe('runSeed', () => {
  it('populates every section and the grados', async () => {
    await runSeed(db);
    for (const key of Object.keys(sectionSchemas) as SectionKey[]) {
      expect(await getSection(db, key), key).not.toBeNull();
    }
    expect((await listGrados(db)).map((g) => g.slug)).toEqual(['gieia', 'gim']);
  });

  it('never overwrites edits', async () => {
    await runSeed(db);
    const pie = (await getSection(db, 'pie'))!;
    await saveSection(db, 'pie', { ...pie, cif: 'X00000000' });
    await runSeed(db);
    expect((await getSection(db, 'pie'))!.cif).toBe('X00000000');
    expect(await listGrados(db)).toHaveLength(2);
  });

  it('keeps edited grados and re-inserts only a deleted section', async () => {
    await runSeed(db);
    const [gieia] = await listGrados(db);
    await saveGrado(db, { ...gieia, descripcion: 'Editada' }, gieia.id);
    const equipo = [{ nombre: 'A', cargo: 'B' }];
    await saveSection(db, 'equipo', equipo);
    await db.delete(sections).where(eq(sections.key, 'pie'));
    await runSeed(db);
    expect((await listGrados(db))[0].descripcion).toBe('Editada');
    expect(await getSection(db, 'equipo')).toEqual(equipo);
    expect(await getSection(db, 'pie')).not.toBeNull();
  });
});
