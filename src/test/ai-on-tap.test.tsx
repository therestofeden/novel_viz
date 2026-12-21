import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import type { FictionAnalysis } from "@/lib/novel-types";
import { DNA_AXIS_IDS } from "@/lib/novel-types";

const m = vi.hoisted(() => ({
  invoke: vi.fn(), upsert: vi.fn(), mapBook: vi.fn(), rpc: vi.fn(), saved: null as null | { axis_overrides: Record<string, number> },
}));
vi.mock("@/lib/map-book", () => ({ mapBookInBackground: m.mapBook }));
vi.mock("@/hooks/useAuth", () => { const v = { user: { id: "u1" }, session: { user: { id: "u1" } } }; return { useAuth: () => v }; });
vi.mock("@/components/BuyButton", () => ({ BuyButton: () => null, prewarmBuyLinks: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = (table: string) => {
    const c: Record<string, unknown> = {};
    for (const k of ["select", "eq", "in", "order", "limit"]) c[k] = () => c;
    c.maybeSingle = async () => ({ data: table === "book_overrides" ? m.saved : null, error: null });
    c.upsert = (...a: unknown[]) => { m.upsert(table, ...a); return Promise.resolve({ error: null }); };
    c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
    return c;
  };
  return { supabase: { from: chain, rpc: m.rpc, functions: { invoke: m.invoke }, auth: { getSession: async () => ({ data: { session: null } }) } } };
});

import { BookDNA } from "@/components/BookDNA";
import { OPEN_DNA_EVENT } from "@/lib/dna-glyph";

const BOOK = {
  bookType: "fiction", title: "Rebecca", author: "Daphne du Maurier", confidence: "high",
  characters: [], relationships: [], events: [], lanes: [],
  dna: { signature: "s", axes: DNA_AXIS_IDS.map((id) => ({ id, score: 40, evidence: "e" })) },
  recommendation: { title: "Wives and Daughters", author: "Elizabeth Gaskell", similarity: 80, why: "w", shared_axes: [], divergent_axes: [] },
} as unknown as FictionAnalysis;
const open = () => render(<MemoryRouter><BookDNA analysis={BOOK} cacheKey="v3|rebecca||" /></MemoryRouter>);
const settle = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

describe("AI calls on the book page wait for the reader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.saved = null;
    m.rpc.mockResolvedValue({ data: [], error: null });
    m.invoke.mockResolvedValue({ data: null, error: null });
    m.mapBook.mockResolvedValue("wives-and-daughters");
    (AbortSignal as unknown as { timeout: () => AbortSignal }).timeout ??= () => new AbortController().signal;
    // every poster is on screen at once
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private cb: (e: unknown[]) => void) {}
      observe() { this.cb([{ isIntersecting: true }]); }
      disconnect() {}
      unobserve() {}
    });
  });

  it("opening a book saves nothing, asks for no recommendation and maps nothing", async () => {
    open();
    await screen.findByText("Map this book");
    await settle(1300);
    expect(m.upsert).not.toHaveBeenCalled();
    expect(m.invoke).not.toHaveBeenCalled();
    expect(m.mapBook).not.toHaveBeenCalled();
  });

  it("reopening a book with a saved take does not save it again", async () => {
    m.saved = { axis_overrides: { [DNA_AXIS_IDS[0]]: 62.35 } };
    open();
    await screen.findByText(/Your take differs/);
    await settle(1300);
    expect(m.upsert).not.toHaveBeenCalled();
    // it may read a stored recommendation, but never ask for a new one
    expect(m.invoke.mock.calls.length).toBeGreaterThan(0);
    for (const [name, o] of m.invoke.mock.calls) {
      expect(String(name)).toMatch(/^recommend-by-dna/);
      expect(o.body.cached_only).toBe(true);
    }
  });

  it("moving a quality asks for nothing; the button does", async () => {
    open();
    await screen.findByText("Map this book");
    act(() => { window.dispatchEvent(new Event(OPEN_DNA_EVENT)); });
    const bar = (await screen.findAllByRole("slider"))[0];
    fireEvent.keyDown(bar, { key: "ArrowRight" });
    await settle(1300);
    const asked = () => m.invoke.mock.calls.filter(([n]) => String(n).startsWith("recommend-by-dna"));
    expect(asked()).toHaveLength(0);
    m.invoke.mockResolvedValue({ data: { recommendation: { title: "Cranford", author: "Elizabeth Gaskell", similarity: 82, why: "w", shared_axes: [], divergent_axes: [] } }, error: null });
    fireEvent.click(screen.getByRole("button", { name: "Suggest a book for my version" }));
    expect(await screen.findByText(/For your version:/)).toHaveTextContent("Cranford by Elizabeth Gaskell");
    expect(asked()).toHaveLength(1);
    expect(asked()[0][1].body.cached_only).toBeUndefined();
    // moving again: that answer was for another version
    fireEvent.keyDown(bar, { key: "ArrowRight" });
    expect(await screen.findByRole("button", { name: "Suggest a book for my version" })).toBeInTheDocument();
    expect(screen.queryByText(/For your version:/)).toBeNull();
  });

  it("clearing a saved take is still saved", async () => {
    m.saved = { axis_overrides: { [DNA_AXIS_IDS[0]]: 62 } };
    open();
    await screen.findByText(/Your take differs/);
    act(() => { window.dispatchEvent(new Event(OPEN_DNA_EVENT)); });
    fireEvent.click(await screen.findByRole("button", { name: "Reset" }));
    await waitFor(() => expect(m.upsert).toHaveBeenCalledTimes(1), { timeout: 2000 });
    expect(m.upsert.mock.calls[0][1]).toMatchObject({ cache_key: "v3|rebecca||", axis_overrides: {} });
  });

  it("a tap maps the pick in place", async () => {
    open();
    fireEvent.click(await screen.findByText("Map this book"));
    expect(m.mapBook).toHaveBeenCalledExactlyOnceWith("Wives and Daughters", "Elizabeth Gaskell");
    await waitFor(() => expect(screen.getByText("Wives and Daughters", { selector: ".sr-only" }).closest("a")).toHaveAttribute("href", "/book/wives-and-daughters"));
  });
});
