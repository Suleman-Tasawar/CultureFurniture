import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import pg from "pg";
import { schema } from "./schema";

export type AppDatabase = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface DatabaseHandle {
  db: AppDatabase;
  adapterName: "node-postgres" | "pglite";
  close: () => Promise<void>;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "user" (
    "id" text PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "email" text NOT NULL UNIQUE,
    "email_verified" boolean DEFAULT false NOT NULL,
    "image" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    "role" text DEFAULT 'customer' NOT NULL,
    "banned" boolean DEFAULT false,
    "ban_reason" text,
    "ban_expires" timestamp
  )`,
  `CREATE TABLE IF NOT EXISTS "session" (
    "id" text PRIMARY KEY NOT NULL,
    "expires_at" timestamp NOT NULL,
    "token" text NOT NULL UNIQUE,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    "ip_address" text,
    "user_agent" text,
    "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "impersonated_by" text
  )`,
  `CREATE TABLE IF NOT EXISTS "account" (
    "id" text PRIMARY KEY NOT NULL,
    "account_id" text NOT NULL,
    "provider_id" text NOT NULL,
    "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "access_token" text,
    "refresh_token" text,
    "id_token" text,
    "access_token_expires_at" timestamp,
    "refresh_token_expires_at" timestamp,
    "scope" text,
    "password" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "verification" (
    "id" text PRIMARY KEY NOT NULL,
    "identifier" text NOT NULL,
    "value" text NOT NULL,
    "expires_at" timestamp NOT NULL,
    "created_at" timestamp DEFAULT now(),
    "updated_at" timestamp DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "categories" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "slug" text NOT NULL UNIQUE,
    "description" text DEFAULT '' NOT NULL,
    "image_url" text NOT NULL,
    "display_order" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "products" (
    "id" serial PRIMARY KEY NOT NULL,
    "category_id" integer NOT NULL REFERENCES "categories"("id") ON DELETE RESTRICT,
    "name" text NOT NULL,
    "slug" text NOT NULL UNIQUE,
    "image_url" text NOT NULL,
    "price" integer NOT NULL,
    "sale_price" integer,
    "stock" integer DEFAULT 10 NOT NULL,
    "likes" integer DEFAULT 0 NOT NULL,
    "finishes" jsonb NOT NULL,
    "details" text NOT NULL,
    "featured" boolean DEFAULT false NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "orders" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_number" text NOT NULL UNIQUE,
    "user_id" text REFERENCES "user"("id") ON DELETE SET NULL,
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "customer_phone" text NOT NULL,
    "shipping_address" text NOT NULL,
    "city" text NOT NULL,
    "payment_method" text DEFAULT 'cod' NOT NULL,
    "notes" text DEFAULT '' NOT NULL,
    "subtotal" integer NOT NULL,
    "shipping_fee" integer DEFAULT 0 NOT NULL,
    "total" integer NOT NULL,
    "status" text DEFAULT 'pending' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "order_items" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_id" integer NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "product_id" integer REFERENCES "products"("id") ON DELETE SET NULL,
    "product_name" text NOT NULL,
    "product_image" text NOT NULL,
    "finish_name" text NOT NULL,
    "unit_price" integer NOT NULL,
    "quantity" integer NOT NULL,
    "line_total" integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "inquiries" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "email" text NOT NULL,
    "phone" text NOT NULL,
    "referral_source" text NOT NULL,
    "message" text NOT NULL,
    "status" text DEFAULT 'new' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "subscribers" (
    "id" serial PRIMARY KEY NOT NULL,
    "email" text NOT NULL UNIQUE,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
];

async function ensureSchema(db: AppDatabase): Promise<void> {
  for (const statement of SCHEMA_STATEMENTS) {
    await db.execute(sql.raw(statement));
  }
}

export async function createDatabase(options?: {
  databaseUrl?: string;
  pgliteDir?: string;
}): Promise<DatabaseHandle> {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    const pool = new pg.Pool({ connectionString: databaseUrl });
    const db = drizzleNodePg(pool, { schema });
    await ensureSchema(db);
    return {
      db,
      adapterName: "node-postgres",
      close: async () => {
        await pool.end();
      },
    };
  }

  const pgliteDir = options?.pgliteDir ?? path.resolve(process.cwd(), "data", "pgdata");
  if (pgliteDir !== ":memory:") {
    fs.mkdirSync(pgliteDir, { recursive: true });
  }

  const client = pgliteDir === ":memory:" ? new PGlite() : new PGlite(pgliteDir);
  const db = drizzlePglite(client, { schema });
  await ensureSchema(db);

  return {
    db,
    adapterName: "pglite",
    close: async () => {
      await client.close();
    },
  };
}
