CREATE TABLE "actividades" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"serie_id" integer,
	"titulo" text NOT NULL,
	"fecha" date NOT NULL,
	"resumen" text NOT NULL,
	"publicada" boolean DEFAULT false NOT NULL,
	"portada_foto_id" integer,
	CONSTRAINT "actividades_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "fotos" (
	"id" serial PRIMARY KEY NOT NULL,
	"actividad_id" integer NOT NULL,
	"blob_url" text NOT NULL,
	"thumb_url" text NOT NULL,
	"ancho" integer NOT NULL,
	"alto" integer NOT NULL,
	"bytes" integer NOT NULL,
	"alt" text DEFAULT '' NOT NULL,
	"orden" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "grados" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"siglas" text NOT NULL,
	"nombre" text NOT NULL,
	"descripcion" text NOT NULL,
	"enlaces" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"orden" integer NOT NULL,
	CONSTRAINT "grados_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "sections" (
	"key" text PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "series" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"titulo" text NOT NULL,
	"descripcion" text,
	"orden" integer NOT NULL,
	CONSTRAINT "series_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "actividades" ADD CONSTRAINT "actividades_serie_id_series_id_fk" FOREIGN KEY ("serie_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "actividades" ADD CONSTRAINT "actividades_portada_foto_id_fotos_id_fk" FOREIGN KEY ("portada_foto_id") REFERENCES "public"."fotos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_actividad_id_actividades_id_fk" FOREIGN KEY ("actividad_id") REFERENCES "public"."actividades"("id") ON DELETE cascade ON UPDATE no action;