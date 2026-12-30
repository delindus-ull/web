import { boolean, date, integer, jsonb, pgTable, serial, text, timestamp, type AnyPgColumn } from 'drizzle-orm/pg-core';

export const sections = pgTable('sections', {
  key: text('key').primaryKey(),
  data: jsonb('data').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const grados = pgTable('grados', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  siglas: text('siglas').notNull(),
  nombre: text('nombre').notNull(),
  descripcion: text('descripcion').notNull(),
  enlaces: jsonb('enlaces').notNull().default([]),
  orden: integer('orden').notNull(),
});

export const series = pgTable('series', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  titulo: text('titulo').notNull(),
  descripcion: text('descripcion'),
  orden: integer('orden').notNull(),
});

export const actividades = pgTable('actividades', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  serieId: integer('serie_id').references(() => series.id, { onDelete: 'set null' }),
  titulo: text('titulo').notNull(),
  fecha: date('fecha').notNull(),
  resumen: text('resumen').notNull(),
  publicada: boolean('publicada').notNull().default(false),
  portadaFotoId: integer('portada_foto_id').references((): AnyPgColumn => fotos.id, { onDelete: 'set null' }),
});

export const fotos = pgTable('fotos', {
  id: serial('id').primaryKey(),
  actividadId: integer('actividad_id').notNull().references(() => actividades.id, { onDelete: 'cascade' }),
  blobUrl: text('blob_url').notNull(),
  thumbUrl: text('thumb_url').notNull(),
  ancho: integer('ancho').notNull(),
  alto: integer('alto').notNull(),
  bytes: integer('bytes').notNull(),
  alt: text('alt').notNull().default(''),
  encuadre: integer('encuadre').notNull().default(50),
  orden: integer('orden').notNull(),
});
