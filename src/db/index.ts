export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<T[]>;
  get<T = any>(sql: string, params?: any[]): Promise<T | null>;
  run(sql: string, params?: any[]): Promise<{ changes: number; lastInsertRowid?: number | bigint }>;
  exec(sql: string): Promise<void>;
}

let localDbInstance: any = null;

function getLocalDatabase() {
  if (localDbInstance) return localDbInstance;
  // Use eval('require') so Next.js webpack Edge compiler does not attempt to bundle node built-ins
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const req = eval("require");
  const { DatabaseSync } = req("node:sqlite");
  const path = req("path");
  const dbPath = path.resolve(process.cwd(), "insurance_local.db");
  const db = new DatabaseSync(dbPath);
  localDbInstance = db;
  return db;
}

export function getDb(customBinding?: any): DatabaseClient {
  let binding = customBinding;

  if (!binding) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-implied-eval
      const req = eval("require");
      const { getRequestContext } = req("@cloudflare/next-on-pages");
      const ctx = getRequestContext();
      if (ctx?.env?.DB) {
        binding = ctx.env.DB;
      }
    } catch {
      // Not in Cloudflare Pages context
    }
  }

  if (!binding) {
    binding = (process.env as any)?.DB || (globalThis as any)?.DB;
  }

  // Cloudflare D1 Database binding
  if (binding && typeof binding.prepare === "function") {
    return {
      async query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        const stmt = binding.prepare(sql).bind(...params);
        const { results } = await stmt.all();
        return (results || []) as T[];
      },
      async get<T = any>(sql: string, params: any[] = []): Promise<T | null> {
        const stmt = binding.prepare(sql).bind(...params);
        const res = await stmt.first();
        return (res || null) as T | null;
      },
      async run(sql: string, params: any[] = []): Promise<{ changes: number; lastInsertRowid?: number | bigint }> {
        const stmt = binding.prepare(sql).bind(...params);
        const res = await stmt.run();
        return { changes: res.meta?.changes ?? 0, lastInsertRowid: res.meta?.last_row_id };
      },
      async exec(sql: string): Promise<void> {
        await binding.exec(sql);
      }
    };
  }

  // Local Node.js SQLite fallback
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
