import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));

vi.mock("@/hooks/useAuth", () => {
  const value = { session: { user: { id: "u1" } }, loading: false, signOut: vi.fn(), geminiKey: null };
  return { useAuth: () => value };
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke },
    from: () => ({ select: () => Promise.resolve({ data: [], count: 3, error: null }) }),
  },
}));
vi.mock("@/components/BuyButton", () => ({ BuyButton: () => null, prewarmBuyLinks: vi.fn() }));

import AntiShelf from "@/pages/AntiShelf";

const picks = (title: string) => ({
  rationale: "", recommendations: [{ title, author: "A. Writer", one_liner: "why", tags: [], echoes: [] }],
});
const forced = () => invoke.mock.calls.filter(([, o]) => o.body.force !== false);
const open = () => render(<MemoryRouter><AntiShelf /></MemoryRouter>);

describe("Anti-Shelf only pays for picks when asked", () => {
  beforeEach(() => {
    invoke.mockReset();
    // jsdom has no AbortSignal.timeout
    (AbortSignal as unknown as { timeout: () => AbortSignal }).timeout ??= () => new AbortController().signal;
  });

  it("shows saved picks on open, says the shelf changed, and does not refresh them", async () => {
    invoke.mockResolvedValue({ data: { payload: picks("Saved Book"), stale: true, generated_at: "2026-12-02T10:00:00Z" }, error: null });
    open();
    expect(await screen.findByText("Saved Book")).toBeInTheDocument();
    expect(screen.getByText(/have changed since then/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("02 / Stretch picks"));
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
    fireEvent.click(screen.getByText("01 / More like this"));
    await screen.findByText("Saved Book");
    expect(invoke).toHaveBeenCalledTimes(2);
    expect(forced()).toHaveLength(0);
  });

  it("waits for a tap when there are no picks yet", async () => {
    invoke.mockResolvedValueOnce({ data: { payload: null }, error: null });
    open();
    const button = await screen.findByRole("button", { name: "Find my picks" });
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(forced()).toHaveLength(0);
    invoke.mockResolvedValueOnce({ data: { payload: picks("New Book"), generated_at: "2026-12-21T10:00:00Z" }, error: null });
    fireEvent.click(button);
    expect(await screen.findByText("New Book")).toBeInTheDocument();
    expect(forced()).toHaveLength(1);
  });

  it("keeps the picks and explains when a refresh is refused", async () => {
    invoke.mockResolvedValueOnce({ data: { payload: picks("Saved Book"), generated_at: "2026-12-02T10:00:00Z" }, error: null });
    open();
    invoke.mockResolvedValueOnce({ data: null, error: { message: "x", context: { json: async () => ({ error: "That's all the new picks for today." }) } } });
    fireEvent.click(await screen.findByRole("button", { name: "Find new picks" }));
    expect(await screen.findByText("That's all the new picks for today.")).toBeInTheDocument();
    expect(screen.getByText("Saved Book")).toBeInTheDocument();
  });

  it("does not retry a failed load by itself", async () => {
    invoke.mockResolvedValue({ data: null, error: { message: "down" } });
    open();
    expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(forced()).toHaveLength(0);
  });
});
