import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { DNA_AXIS_IDS, NF_DNA_AXIS_IDS } from "@/lib/novel-types";

const m = vi.hoisted(() => ({ shelf: [] as unknown[], books: {} as Record<string, unknown> }));
vi.mock("@/hooks/useAuth", () => { const v = { user: { id: "u1" }, session: { user: { id: "u1" } }, loading: false }; return { useAuth: () => v }; });
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let key = "";
      const c: Record<string, unknown> = {};
      for (const k of ["select", "order"]) c[k] = () => c;
      c.eq = (_: string, v: string) => { key = v; return c; };
      c.maybeSingle = async () => ({ data: m.books[key] ?? null, error: null });
      c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: table === "shelf_books" ? m.shelf : [], error: null }).then(ok);
      return c;
    },
  },
}));

import Compare from "@/pages/Compare";

const axes = (ids: readonly string[], score: number) => ids.map((id) => ({ id, score, evidence: "" }));
const novel = (title: string, score: number) => ({
  cache_key: title, title, author: "A",
  analysis: {
    bookType: "fiction", title, author: "A", summary: "", explanation: "", confidence: "high",
    lanes: [{ id: "l1", name: "Town", description: "" }, { id: "l2", name: "The Late Betrayal", description: "" }],
    characters: [
      { id: "p", name: "Pip", role: "protagonist", laneId: "l1", description: "", introducedAt: 0 },
      { id: "v", name: "Hidden Villain", role: "antagonist", laneId: "l2", description: "", introducedAt: 80 },
    ],
    relationships: [], dna: { signature: "", axes: axes(DNA_AXIS_IDS, score) },
    events: [{ id: "e1", laneId: "l1", position: 5, title: "Start", description: "", characterIds: ["p"] }, { id: "e2", laneId: "l2", position: 90, title: "End", description: "", characterIds: ["v"] }],
  },
});
const essay = { cache_key: "N", title: "N", author: "B", analysis: { bookType: "nonfiction", title: "N", author: "B", summary: "", dna: { signature: "", axes: axes(NF_DNA_AXIS_IDS, 50) } } };
const open = (a: string, b: string) => render(<MemoryRouter initialEntries={[`/compare?a=${a}&b=${b}`]}><Compare /></MemoryRouter>);

describe("Compare", () => {
  beforeEach(() => { localStorage.clear(); m.books = { X: novel("X", 40), Y: novel("Y", 60), N: essay }; m.shelf = [{ id: "1", cache_key: "X", title: "X", author: "A", status: "reading" }, { id: "2", cache_key: "Y", title: "Y", author: "A", status: "reading" }]; });

  it("lists each quality once and scores like the book page", async () => {
    open("X", "Y");
    expect(await screen.findByText("80%")).toBeInTheDocument();
    const table = screen.getByText("Axis").parentElement!.parentElement!;
    expect(within(table).getAllByText("20")).toHaveLength(DNA_AXIS_IDS.length);
  });

  it("gives no score for a novel against non-fiction", async () => {
    open("X", "N");
    expect(await screen.findByText(/there is no match to give/)).toBeInTheDocument();
    expect(screen.queryByText("Axis")).toBeNull();
  });

  it("keeps an unfinished novel's late characters and storylines back", async () => {
    open("X", "Y");
    expect((await screen.findAllByText(/Spoilers hidden after 25%/)).length).toBe(2);
    expect(screen.queryAllByText(/Hidden Villain/)).toHaveLength(0);
    expect(screen.queryAllByText("The Late Betrayal")).toHaveLength(0);
  });

  it("shows everything once both are finished", async () => {
    m.shelf = (m.shelf as { status: string }[]).map((s) => ({ ...s, status: "finished" }));
    open("X", "Y");
    expect((await screen.findAllByText("The Late Betrayal")).length).toBe(2);
    expect(screen.queryByText(/Spoilers hidden/)).toBeNull();
  });
});
