import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const m = vi.hoisted(() => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/lib/track", () => ({ track: vi.fn(), sessionId: () => "s" }));
vi.mock("@/hooks/useAuth", () => { const v = { user: null, session: null, geminiKey: null }; return { useAuth: () => v }; });
vi.mock("@/components/DrawYourShape", () => ({ DrawYourShape: () => null, DrawYourShapeAtHome: () => null, default: () => null }));
vi.mock("@/integrations/supabase/client", () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    for (const k of ["select", "eq", "in", "order", "limit", "not", "is", "gte"]) c[k] = () => c;
    c.maybeSingle = async () => ({ data: null, error: null });
    c.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
    return c;
  };
  return { supabase: { from: chain, rpc: async () => ({ data: null, error: null }), functions: { invoke: async () => ({ data: null, error: null }) },
    auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});

import Index from "@/pages/Index";

type Job = { title: string; finish: (title?: string, slug?: string) => void };
let jobs: Job[] = [];
let searches: string[] = [];
let searchUrls: string[] = [];
let searchInits: (RequestInit | undefined)[] = [];
let searchReply: () => unknown = () => ({ results: [] });
const enc = new TextEncoder();

beforeEach(() => {
  jobs = []; searches = []; searchUrls = []; searchInits = []; searchReply = () => ({ results: [] });
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
  (AbortSignal as unknown as { timeout: () => AbortSignal }).timeout ??= () => new AbortController().signal;
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} unobserve() {} });
  vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("search-books")) { searchInits.push(init); searchUrls.push(url); searches.push(JSON.parse(String(init?.body)).q); return new Response(JSON.stringify(searchReply())); }
    if (url.includes("analyze-novel")) {
      const title = JSON.parse(String(init?.body)).title as string;
      let ctl!: ReadableStreamDefaultController<Uint8Array>;
      const body = new ReadableStream<Uint8Array>({ start(c) { ctl = c; } });
      jobs.push({ title, finish: (t = title, slug = "a-slug") => {
        const analysis = { bookType: "fiction", title: t, author: "A", confidence: "high", summary: "", lanes: [], characters: [], relationships: [], events: [], explanation: "", dna: { axes: [], signature: "" }, recommendation: { title: "", author: "", similarity: 0, why: "", shared_axes: [], divergent_axes: [] } };
        ctl.enqueue(enc.encode(`event: analysis\ndata: ${JSON.stringify({ analysis, cached: false, cacheKey: `v3|${t}||a`, slug })}\n\n`)); ctl.close();
      } });
      return { ok: true, status: 200, body } as unknown as Response;
    }
    return new Response("{}", { status: 404 });
  }));
});

const box = () => screen.getByRole("combobox") as HTMLInputElement;
const open = () => render(<MemoryRouter><Index /></MemoryRouter>);
const map = async (t: string) => { fireEvent.change(box(), { target: { value: t } }); fireEvent.submit(box().closest("form")!); await waitFor(() => expect(jobs.at(-1)?.title).toBe(t)); };
const settle = (ms = 30) => act(() => new Promise((r) => setTimeout(r, ms)));

describe("looking up another book while one is being mapped", () => {
  it("keeps the box usable; the newest book opens and the older one is announced", async () => {
    open();
    await map("Book One");
    expect(box()).not.toBeDisabled();
    await map("Book Two");
    jobs[0].finish(); await settle();
    expect(box()).toBeInTheDocument(); // Book One did not take over the page
    expect(m.toast.success).toHaveBeenCalledWith("“Book One” is ready", expect.anything());
    jobs[1].finish("Book Two", "book-two"); await settle();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(window.location.pathname).toBe("/book/book-two");
  });

  it("does not open a map under someone who is typing the next title", async () => {
    open();
    await map("Book One");
    fireEvent.change(box(), { target: { value: "Boo" } });
    jobs[0].finish(); await settle();
    expect(box().value).toBe("Boo");
    expect(m.toast.success).toHaveBeenCalledOnce();
    // and "Open" brings it up
    const { action } = m.toast.success.mock.calls[0][1];
    act(() => action.onClick());
    await waitFor(() => expect(jobs).toHaveLength(2));
    expect(jobs[1].title).toBe("Book One");
  });

  it("leaves another page's address alone when the map finishes there", async () => {
    const { unmount } = open();
    await map("Book One");
    unmount();
    window.history.replaceState(null, "", "/shelf");
    jobs[0].finish(); await settle();
    expect(window.location.pathname).toBe("/shelf");
    expect(m.toast.success).toHaveBeenCalledWith("“Book One” is ready", expect.anything());
  });

  it("never pays twice for the same book", async () => {
    open();
    await map("Book One");
    fireEvent.change(box(), { target: { value: "Book" } });
    fireEvent.change(box(), { target: { value: "Book One" } });
    fireEvent.submit(box().closest("form")!);
    await settle();
    expect(jobs).toHaveLength(1);
  });
});

describe("when the book catalogue doesn't answer", () => {
  it("says so, and searching again asks again", async () => {
    searchReply = () => ({ results: [], incomplete: true });
    open();
    fireEvent.change(box(), { target: { value: "resto qui" } });
    const again = await screen.findByRole("button", { name: "Search again" }, { timeout: 2000 });
    expect(screen.queryByText(/couldn't find that title/)).toBeNull();
    searchReply = () => ({ results: [{ key: "1", title: "Resto qui", author: "Marco Balzano" }] });
    fireEvent.click(again);
    expect(await screen.findByText("Marco Balzano", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(searches).toEqual(["resto qui", "resto qui"]);
  });
});

it("never offers to map a bare ISBN nobody knows", async () => {
  open();
  fireEvent.change(box(), { target: { value: "9788804738879" } });
  await screen.findByText(/couldn't find that ISBN/, {}, { timeout: 2000 });
  fireEvent.submit(box().closest("form")!);
  await settle();
  expect(jobs).toHaveLength(0);
});

it("keeps the query out of the URL, and still sends no CORS preflight", async () => {
  open();
  fireEvent.change(box(), { target: { value: "resto qui" } });
  await waitFor(() => expect(searches).toEqual(["resto qui"]), { timeout: 2000 });
  expect([...new URL(searchUrls[0]).searchParams.keys()]).toEqual(["forceFunctionRegion"]);
  // A string body with no headers is a CORS "simple" request (text/plain).
  expect(searchInits[0]?.method).toBe("POST");
  expect(typeof searchInits[0]?.body).toBe("string");
  expect([...new Headers(searchInits[0]?.headers).keys()]).toEqual([]);
});
