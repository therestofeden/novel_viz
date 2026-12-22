import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { NonFictionAnalysis } from "@/lib/novel-types";

const m = vi.hoisted(() => ({
  user: null as null | { id: string }, rows: [] as Record<string, unknown>[], calls: [] as [string, unknown][], refuse: null as null | { message: string },
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: m.user, loading: false }) }));
vi.mock("@/hooks/useMembership", () => { const v = { loading: false, paywall: false, isMember: false, openMembership: vi.fn() }; return { useMembership: () => v }; });
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let write = false;
      const c: Record<string, unknown> = {};
      for (const k of ["select", "eq", "order", "limit"]) c[k] = () => c;
      c.maybeSingle = async () => ({ data: null, error: null });
      c.upsert = (row: unknown) => { write = true; m.calls.push([`${table}.upsert`, row]); return c; };
      c.delete = () => { write = true; m.calls.push([`${table}.delete`, null]); return c; };
      c.then = (ok: (v: unknown) => unknown) =>
        Promise.resolve(write && m.refuse ? { data: null, error: m.refuse } : { data: table === "idea_notes" ? m.rows : [], error: null }).then(ok);
      return c;
    },
  },
}));

import { IdeasTab } from "@/components/IdeasTab";
import { NotesSection } from "@/components/notes/NotesSection";
import { PageNotes } from "@/components/notes/PageNotes";
import { useSpoilerView } from "@/hooks/useSpoilerView";
import { loadIdeaMarks, marksFor, resetIdeaNotes, saveIdeaMark } from "@/lib/idea-notes";

const KEY = "v3|sapiens||";
const BOOK = {
  bookType: "nonfiction", title: "Sapiens", argumentPillars: [],
  ideaCards: [
    { id: "i1", tag: "core_thesis", claim: "Myths let strangers cooperate.", evidence: "e" },
    { id: "i2", tag: "evidence", claim: "Wheat domesticated us.", evidence: "e" },
  ],
} as unknown as NonFictionAnalysis;
const Page = () => (
  <PageNotes analysis={BOOK} cacheKey={KEY} view={useSpoilerView(KEY, false)} finished={false}>
    <IdeasTab analysis={BOOK} cacheKey={KEY} />
    <NotesSection bookKey={KEY} ideas={BOOK.ideaCards} />
  </PageNotes>
);
const page = () => render(<MemoryRouter><Page /></MemoryRouter>);
const cards = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /^cards/i }));
  await screen.findAllByRole("button", { name: /idea/ }); // the views cross-fade
};
const local = () => JSON.parse(localStorage.getItem(`nviz_ideas_${KEY}`) ?? "null");

describe("notes on ideas", () => {
  beforeEach(() => { localStorage.clear(); resetIdeaNotes(); m.user = null; m.rows = []; m.calls = []; m.refuse = null; });

  it("signed in: a note goes to the account and shows under Your notes", async () => {
    m.user = { id: "u1" };
    page(); await cards();
    fireEvent.click(screen.getAllByRole("button", { name: "Add a note on this idea" })[0]);
    const box = screen.getByPlaceholderText("Add a note on this idea…");
    fireEvent.change(box, { target: { value: "Like brands." } });
    fireEvent.blur(box);
    await waitFor(() => expect(m.calls).toHaveLength(1));
    expect(m.calls[0]).toEqual(["idea_notes.upsert", expect.objectContaining({ user_id: "u1", cache_key: KEY, idea_id: "i1", note: "Like brands.", claim: "Myths let strangers cooperate." })]);
    expect(screen.getByText("On the ideas").parentElement).toHaveTextContent("Like brands.");
    expect(local()).toBeNull();
  });

  it("signed out: keeps them in this browser", async () => {
    page(); await cards();
    fireEvent.click(screen.getAllByRole("button", { name: "Star this idea" })[1]);
    expect(local()).toMatchObject({ stars: ["i2"] });
    expect(m.calls).toHaveLength(0);
  });

  it("moves what this browser had to the account, once, without touching account notes", async () => {
    localStorage.setItem(`nviz_ideas_${KEY}`, JSON.stringify({ stars: ["i2"], notes: { i1: "old browser note", i2: "wheat!" } }));
    m.user = { id: "u1" };
    m.rows = [{ idea_id: "i1", claim: "c", note: "account note", starred: false }];
    page();
    await waitFor(() => expect(m.calls).toHaveLength(1));
    expect(m.calls[0][1]).toEqual([expect.objectContaining({ idea_id: "i2", note: "wheat!", starred: true, claim: "Wheat domesticated us." })]);
    expect(await screen.findAllByText("account note")).not.toHaveLength(0);
    await waitFor(() => expect(local()).toBeNull());
  });

  it("keeps the browser copy when the move fails", async () => {
    localStorage.setItem(`nviz_ideas_${KEY}`, JSON.stringify({ stars: [], notes: { i1: "precious" } }));
    m.user = { id: "u1" }; m.refuse = { message: "down" };
    page();
    await waitFor(() => expect(m.calls).toHaveLength(1));
    await act(async () => {});
    expect(local().notes.i1).toBe("precious");
    expect(screen.getByText("On the ideas").parentElement).toHaveTextContent("precious");
  });

  it("never drops typed words when a save is refused", async () => {
    m.user = { id: "u1" };
    page(); await cards(); m.refuse = { message: "down" };
    fireEvent.click(screen.getAllByRole("button", { name: "Add a note on this idea" })[0]);
    const box = screen.getByPlaceholderText("Add a note on this idea…");
    fireEvent.change(box, { target: { value: "keep me" } }); fireEvent.blur(box);
    await act(async () => {});
    expect(screen.getByDisplayValue("keep me")).toBeInTheDocument();
  });

  it("a save that arrives after signing out stays out of the next reader's page and browser", async () => {
    await loadIdeaMarks(KEY, null, () => "");
    const mark = { ideaId: "i1", claim: "Myths let strangers cooperate.", note: "private", starred: false };
    await saveIdeaMark(KEY, "u1", mark); // u1's last words, still on their way
    expect(m.calls).toHaveLength(1);
    expect(marksFor(KEY)).toEqual({});
    await saveIdeaMark(KEY, null, { ideaId: "i2", claim: "c", note: "", starred: true });
    expect(local()).toMatchObject({ stars: ["i2"], notes: {} });
  });

  it("the starred button shows only starred ideas", async () => {
    page(); await cards();
    fireEvent.click(screen.getAllByRole("button", { name: "Star this idea" })[1]);
    fireEvent.click(screen.getByRole("button", { name: /1 starred/ }));
    expect(screen.queryByText("Myths let strangers cooperate.")).toBeNull();
    expect(screen.getByText("Wheat domesticated us.")).toBeInTheDocument();
  });
});
