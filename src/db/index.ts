import path from "path";
import fs from "fs";

export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  get<T = any>(sql: string, params?: any[]): Promise<T | null>;
  run(sql: string, params?: any[]): Promise<{ changes: number; lastInsertRowid?: number | bigint }>;
  exec(sql: string): Promise<void>;
}

let localDbInstance: any = null;

function getLocalDatabase() {
  if (localDbInstance) return localDbInstance;
  // Node.js built-in SQLite
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require("node:sqlite");
  const dbPath = path.resolve(process.cwd(), "insurance_local.db");
  const db = new DatabaseSync(dbPath);
  localDbInstance = db;
  return db;
}

export function getDb(envBinding?: any): DatabaseClient {
  // If running in Cloudflare Pages / Workers environment with D1 binding
  if (envBinding && typeof envBinding.prepare === "function") {
    return {
      async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        const stmt = envBinding.prepare(sql).bind(...params);
        const { results } = await stmt.all();
        return (results || []) as T[];
      },
      async get<T = any>(sql: string, params: any[] = []): Promise<T | null> {
        const stmt = envBinding.prepare(sql).bind(...params);
        const res = await stmt.first();
        return (res || null) as T | null;
      },
      async run(sql: string, params: any[] = []): Promise<{ changes: number; lastInsertRowid?: number | bigint }> {
        const stmt = envBinding.prepare(sql).bind(...params);
        const res = await stmt.run();
        return { changes: res.meta?.changes ?? 0, lastInsertRowid: res.meta?.last_row_id };
      },
      async exec(sql: string): Promise<void> {
        await envBinding.exec(sql);
      }
    };
  }

  // Fallback to local Node.js SQLite
  const localDb = getLocalDatabase();
  return {
    async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
      const stmt = localDb.prepare(sql);
      const rows = stmt.all(...params);
      return rows as T[];
    },
    async get<T = any>(sql: string, params: any[] = []): Promise<T | null> {
      const stmt = localDb.prepare(sql);
      const row = stmt.get(...params);
      return (row || null) as T | null;
    },
    async run(sql: string, params: any[] = []): Promise<{ changes: number; lastInsertRowid?: number | bigint }> {
      const stmt = localDb.prepare(sql);
      const res = stmt.run(...params);
      return { changes: res.changes, lastInsertRowid: res.lastInsertRowid };
    },
    async exec(sql: string): Promise<void> {
      localDb.exec(sql);
    }
  };
}
