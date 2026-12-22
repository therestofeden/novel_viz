/**
 * An in-memory stand-in for the Supabase client: enough of PostgREST for
 * select, insert, upsert, update and delete by column. Use it with
 *   vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);
 */
type Row = Record<string, unknown>;
export const db = {
  tables: {} as Record<string, Row[]>,
  rpcs: {} as Record<string, unknown>,
  /** set to make every read and write fail */
  refuse: null as null | { message: string; code?: string },
  writes: [] as [string, Row][],
  reset() {
    db.tables = {};
    db.rpcs = {};
    db.refuse = null;
    db.writes = [];
  },
};

let made = 0;
function query(table: string) {
  const where: [string, unknown][] = [];
  let op: "select" | "insert" | "update" | "delete" = "select";
  let body: Row = {};
  let single = false;
  let conflict: string[] = [];
  const among: [string, unknown[]][] = [];
  const run = () => {
    if (op !== "select") db.writes.push([`${table}.${op}`, body]);
    if (db.refuse) return { data: null, error: db.refuse };
    const all = (db.tables[table] ??= []);
    const hit = (r: Row) => where.every(([k, v]) => r[k] === v) && among.every(([k, vs]) => vs.includes(r[k]));
    let out = all.filter(hit);
    const old = conflict.length ? all.find((r) => conflict.every((k) => r[k] === body[k])) : undefined;
    if (op === "insert" && old) out = [Object.assign(old, body)];
    else if (op === "insert") {
      made += 1;
      out = [{ id: `row${made}`, created_at: new Date(Date.UTC(2026, 11, 22, 8, 0, made)).toISOString(), ...body }];
      all.push(...out);
    } else if (op === "update") out.forEach((r) => Object.assign(r, body));
    else if (op === "delete") db.tables[table] = all.filter((r) => !hit(r));
    const copies = out.map((r) => ({ ...r })); // like the real one: later writes don't reach into earlier answers
    return { data: single ? (copies[0] ?? null) : copies, error: null };
  };
  const c: Record<string, unknown> = {};
  for (const k of ["select", "order", "limit"]) c[k] = () => c;
  c.eq = (k: string, v: unknown) => (where.push([k, v]), c);
  c.in = (k: string, v: unknown[]) => (among.push([k, v]), c);
  c.insert = (b: Row) => ((op = "insert"), (body = b), c);
  c.upsert = (b: Row, o?: { onConflict?: string }) => ((op = "insert"), (body = b), (conflict = o?.onConflict?.split(",") ?? []), c);
  c.update = (b: Row) => ((op = "update"), (body = b), c);
  c.delete = () => ((op = "delete"), c);
  c.single = c.maybeSingle = () => ((single = true), c);
  c.then = (ok: (v: unknown) => unknown) => Promise.resolve(run()).then(ok);
  return c;
}

export const client = {
  supabase: {
    from: query,
    rpc: async (name: string) => (db.refuse ? { data: null, error: db.refuse } : { data: db.rpcs[name] ?? null, error: null }),
  },
};
