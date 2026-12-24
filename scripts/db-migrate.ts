import "dotenv/config";

import { Pool } from "pg";

async function migrate() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required to run database migrations");

  const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5_000 });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query("select pg_advisory_xact_lock(727002)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id serial PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        name text NOT NULL,
        tagline text NOT NULL DEFAULT '',
        sort_order integer NOT NULL DEFAULT 0,
        is_demo boolean NOT NULL DEFAULT false
      );

      CREATE TABLE IF NOT EXISTS products (
        id serial PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        name text NOT NULL,
        category_id integer REFERENCES categories(id) ON DELETE SET NULL,
        summary text NOT NULL DEFAULT '',
        description text NOT NULL DEFAULT '',
        price integer NOT NULL,
        promo_price integer,
        available boolean NOT NULL DEFAULT true,
        variant_label text NOT NULL DEFAULT '',
        variants jsonb NOT NULL DEFAULT '[]'::jsonb,
        media jsonb NOT NULL DEFAULT '[]'::jsonb,
        popular boolean NOT NULL DEFAULT false,
        featured boolean NOT NULL DEFAULT false,
        is_demo boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);

      CREATE TABLE IF NOT EXISTS uploads (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        mime text NOT NULL,
        size integer NOT NULL,
        data bytea NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS upload_chunks (
        upload_id uuid NOT NULL,
        chunk_index integer NOT NULL,
        chunk_total integer NOT NULL,
        mime text NOT NULL,
        data bytea NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (upload_id, chunk_index)
      );

      CREATE INDEX IF NOT EXISTS upload_chunks_created_idx ON upload_chunks(created_at);

      CREATE TABLE IF NOT EXISTS request_limits (
        key text PRIMARY KEY,
        count integer NOT NULL,
        reset_at timestamptz NOT NULL
      );

      CREATE INDEX IF NOT EXISTS request_limits_reset_idx ON request_limits(reset_at);

      CREATE TABLE IF NOT EXISTS settings (
        key text PRIMARY KEY,
        value text NOT NULL
      );

      CREATE TABLE IF NOT EXISTS orders (
        id serial PRIMARY KEY,
        reference text NOT NULL UNIQUE,
        name text NOT NULL,
        phone text NOT NULL,
        address text NOT NULL,
        note text NOT NULL DEFAULT '',
        items jsonb NOT NULL,
        total bigint NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      DO $migration$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns
          WHERE table_schema = current_schema()
            AND table_name = 'orders'
            AND column_name = 'total'
            AND data_type = 'integer'
        ) THEN
          ALTER TABLE orders ALTER COLUMN total TYPE bigint USING total::bigint;
        END IF;
      END;
      $migration$;

      CREATE TABLE IF NOT EXISTS messages (
        id serial PRIMARY KEY,
        name text NOT NULL,
        phone text NOT NULL,
        email text NOT NULL DEFAULT '',
        message text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS schema_migrations (
        version text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    await client.query("insert into schema_migrations (version) values ($1) on conflict do nothing", ["2026-12-24-01"]);
    await client.query("COMMIT");
    console.log("PostgreSQL schema is up to date.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
