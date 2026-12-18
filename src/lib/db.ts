import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const cache = globalThis as unknown as { dbPool?: Pool; dbLocal?: Promise<PGlite> };

function remotePool(): Pool {
  cache.dbPool ??= new Pool({ connectionString: databaseUrl, max: 1 });
  return cache.dbPool;
}

export type Query = <T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
) => Promise<T[]>;

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    return (await remotePool().query(text, params)).rows as T[];
  }
  const db = await localDb();
  return (await db.query<T>(text, params)).rows;
}

export async function transaction<T>(fn: (query: Query) => Promise<T>): Promise<T> {
  if (databaseUrl !== "") {
    const client = await remotePool().connect();
    try {
      await client.query("begin");
      const query: Query = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
        (await client.query(text, params)).rows as T[];
      const result = await fn(query);
      await client.query("commit");
      return result;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
  const db = await localDb();
  return db.transaction(async (tx) => {
    const query: Query = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await tx.query(text, params)).rows as T[];
    return fn(query);
  });
}

export async function logError(message: string, path?: string, detail?: string) {
  try {
    await sql(`insert into errors (message, path, detail) values ($1, $2, $3)`, [
      message.slice(0, 500),
      path?.slice(0, 300) ?? null,
      detail?.slice(0, 2000) ?? null,
    ]);
  } catch {
    // Keep the original failure. A logging failure should not replace it.
  }
}

async function localDb(): Promise<PGlite> {
  if (process.env.VERCEL) {
    throw new Error("DATABASE_URL is not set");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return cache.dbLocal;
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map(
        (row) => row.name,
      ),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((file) =>
      file.endsWith(".sql"),
    );
    files.sort();
    for (const file of files.filter((name) => !done.has(name))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
