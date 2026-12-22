import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ user: null as null | { id: string }, toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: m.user, loading: false }) }));
vi.mock("@/lib/track", () => ({ track: vi.fn() }));
vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);

import { PendingShape } from "@/components/PendingShape";
import {
  clearShapeDraft, keepForSignUp, loadAnswers, onShapeSaved, readShapeDraft, saveAnswers, saveShapeDraft, waitingShape,
} from "@/lib/shape-store";
import { db } from "./fake-db";

const ANSWERS = { tonal_register: 84, scale: 20 };
const LOVED = ["emma", "stoner"];
const book = (slug: string, title: string, author: string) => ({ slug, title, author, cache_key: `v3|${title.toLowerCase()}||`, is_validated: true });

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  db.reset();
  m.user = null;
  db.tables.shelves = [{ id: "s1", user_id: "u1", is_default: true }];
  db.tables.novel_analyses = [book("emma", "Emma", "Jane Austen"), book("stoner", "Stoner", "John Williams")];
});

describe("a shape drawn while signed out", () => {
  it("stays in this browser", () => {
    expect(readShapeDraft()).toBeNull();
    saveShapeDraft({ answers: ANSWERS, loved: LOVED, done: true });
    expect(readShapeDraft()).toEqual({ answers: ANSWERS, loved: LOVED, done: true });
    clearShapeDraft();
    expect(readShapeDraft()).toBeNull();
  });

  it("nothing drawn leaves nothing behind", () => {
    saveShapeDraft({ answers: ANSWERS, loved: [], done: false });
    saveShapeDraft({ answers: {}, loved: [], done: false });
    expect(localStorage.length).toBe(0);
  });

  it("throws away anything that isn't an answer", () => {
    localStorage.setItem("nv:drawn-shape", JSON.stringify({ answers: { tonal_register: 84, scale: "big", height: 3, realism: 400 }, loved: ["emma", 7] }));
    expect(readShapeDraft()).toEqual({ answers: { tonal_register: 84 }, loved: ["emma"], done: false });
    localStorage.setItem("nv:drawn-shape", "{oops");
    expect(readShapeDraft()).toBeNull();
  });

  it("only waits for an account after they tapped Save, and not for ever", () => {
    saveShapeDraft({ answers: ANSWERS, loved: [], done: true });
    expect(waitingShape()).toBeNull();
    keepForSignUp({ answers: ANSWERS, loved: LOVED, done: true });
    expect(waitingShape()).toEqual({ answers: ANSWERS, loved: LOVED, done: true });
    expect(waitingShape(Date.now() + 25 * 60 * 60 * 1000)).toBeNull();
    // drawing on after tapping Save means they changed their mind
    saveShapeDraft({ answers: ANSWERS, loved: [], done: true });
    expect(waitingShape()).toBeNull();
  });
});

describe("the account", () => {
  it("keeps one shape per reader, the latest", async () => {
    await saveAnswers("u1", ANSWERS);
    await saveAnswers("u1", { realism: 10 });
    await saveAnswers("u2", { realism: 90 });
    expect(await loadAnswers("u1")).toEqual({ realism: 10 });
    expect(db.tables.reader_shapes).toHaveLength(2);
  });

  it("tells 'never drawn' from 'couldn't read'", async () => {
    expect(await loadAnswers("u1")).toBeNull();
    db.refuse = { message: "no" };
    await expect(loadAnswers("u1")).rejects.toBeTruthy();
    await expect(saveAnswers("u1", ANSWERS)).rejects.toBeTruthy();
  });
});

describe("<PendingShape>", () => {
  const signIn = async (id = "u1") => {
    m.user = { id };
    const r = render(<PendingShape />);
    await act(async () => { await new Promise((ok) => setTimeout(ok, 0)); });
    return r;
  };

  it("moves the shape and the loved books to the new account, once", async () => {
    const heard = vi.fn();
    const stop = onShapeSaved(heard);
    keepForSignUp({ answers: ANSWERS, loved: LOVED, done: true });
    const first = await signIn();
    expect(db.tables.reader_shapes).toEqual([expect.objectContaining({ user_id: "u1", answers: ANSWERS })]);
    // on the shelf as read, but not as "finished this year": we don't know when
    expect(db.tables.shelf_books.map((b) => [b.title, b.status, b.finished_at])).toEqual([["Emma", "finished", null], ["Stoner", "finished", null]]);
    expect(m.toast.success).toHaveBeenCalledWith("Your shape is saved. Emma and Stoner are on your shelf.");
    expect(heard).toHaveBeenCalledTimes(1);
    expect(readShapeDraft()).toBeNull();
    first.unmount();
    await signIn();
    expect(db.tables.reader_shapes).toHaveLength(1);
    expect(db.tables.shelf_books).toHaveLength(2);
    stop();
  });

  it("does nothing for someone who drew but never tapped Save", async () => {
    saveShapeDraft({ answers: ANSWERS, loved: LOVED, done: true });
    await signIn();
    expect(db.writes).toEqual([]);
    expect(readShapeDraft()).not.toBeNull();
  });

  it("doesn't touch a book that is already on the shelf", async () => {
    db.tables.shelf_books = [{ id: "b", shelf_id: "s1", cache_key: "old", title: "Emma", author: "Jane Austen", status: "reading" }];
    keepForSignUp({ answers: ANSWERS, loved: ["emma"], done: true });
    await signIn();
    expect(db.tables.shelf_books).toHaveLength(1);
    expect(db.tables.shelf_books[0].status).toBe("reading");
    expect(m.toast.success).toHaveBeenCalledWith("Your shape is saved.");
  });

  it("saves loved books even when every question was skipped", async () => {
    keepForSignUp({ answers: {}, loved: ["emma"], done: true });
    await signIn();
    expect(db.tables.reader_shapes ?? []).toEqual([]);
    expect(db.tables.shelf_books).toHaveLength(1);
    expect(m.toast.success).toHaveBeenCalledWith("Emma is on your shelf.");
  });

  it("keeps the shape in the browser when the account refuses it", async () => {
    keepForSignUp({ answers: ANSWERS, loved: LOVED, done: true });
    db.refuse = { message: "no" };
    await signIn();
    expect(m.toast.error).toHaveBeenCalledWith("Couldn't save your shape. It's still in this browser.");
    expect(readShapeDraft()).toEqual({ answers: ANSWERS, loved: LOVED, done: true });
  });
});
