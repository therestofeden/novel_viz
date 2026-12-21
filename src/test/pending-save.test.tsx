import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ user: null as null | { id: string }, rows: [] as unknown[], shelves: [{ id: "s1" }] as unknown[], insert: vi.fn(), toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: m.user, loading: false }) }));
vi.mock("@/lib/track", () => ({ track: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const c: Record<string, unknown> = {};
      for (const k of ["select", "eq", "limit"]) c[k] = () => c;
      c.insert = (row: unknown) => { m.insert(table, row); return Promise.resolve({ error: null }); };
      c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: table === "shelves" ? m.shelves : m.rows, error: null }).then(ok);
      return c;
    },
  },
}));

import { PendingSave } from "@/components/PendingSave";
import { readPendingSave, rememberSave } from "@/lib/pending-save";

const BOOK = { cacheKey: "v3|the remains of the day||", title: "The Remains of the Day", author: "Kazuo Ishiguro", status: "want" as const };
const signIn = async () => { m.user = { id: "u1" }; const r = render(<PendingSave />); await act(async () => {}); return r; };

describe("Save to shelf survives signing up", () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); m.user = null; m.rows = []; m.shelves = [{ id: "s1" }]; });

  it("does nothing while signed out, then saves the book once", async () => {
    rememberSave(BOOK);
    render(<PendingSave />);
    await act(async () => {});
    expect(m.insert).not.toHaveBeenCalled();
    const { unmount } = await signIn();
    expect(m.insert).toHaveBeenCalledExactlyOnceWith("shelf_books", expect.objectContaining({ user_id: "u1", shelf_id: "s1", cache_key: BOOK.cacheKey, status: "want", started_at: null }));
    expect(m.toast.success).toHaveBeenCalledWith("Saved The Remains of the Day to your shelf · Want to read");
    unmount(); await signIn();
    expect(m.insert).toHaveBeenCalledTimes(1);
  });

  it("leaves a book that is already on the shelf as it is", async () => {
    m.rows = [{ id: "b", cache_key: "other", title: "The Remains of the Day", author: "Kazuo Ishiguro", status: "finished" }];
    rememberSave(BOOK);
    await signIn();
    expect(m.insert).not.toHaveBeenCalled();
    expect(m.toast).toHaveBeenCalledWith("The Remains of the Day is already on your shelf.");
  });

  it("forgets after an hour, and says so when it can't save", async () => {
    rememberSave(BOOK, Date.now() - 61 * 60 * 1000);
    expect(readPendingSave()).toBeNull();
    rememberSave(BOOK); m.shelves = [];
    await signIn();
    expect(m.toast.error).toHaveBeenCalled();
  });
});
