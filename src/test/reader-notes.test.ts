import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);

import { db } from "./fake-db";
import { addNote, changeNote, loadNotes, notesFor, removeNote, resetReaderNotes, saveLine } from "@/lib/reader-notes";
import { furthestNote, inReadingOrder, peopleMet, sceneBefore } from "@/lib/note-places";
import type { Character, PlotEvent } from "@/lib/novel-types";

const KEY = "v3|pride and prejudice|jane austen|";
const texts = () => notesFor(KEY).notes.map((n) => n.text);

describe("a reader's notes", () => {
  beforeEach(() => { resetReaderNotes(); db.reset(); });

  it("loads one reader's notes on one book", async () => {
    db.tables.reader_notes = [
      { id: "a", user_id: "u1", cache_key: KEY, kind: "note", note: "mine", place: 12, about: null, created_at: "2026-12-01" },
      { id: "b", user_id: "u1", cache_key: "other", kind: "note", note: "another book", place: 1, about: null, created_at: "2026-12-01" },
      { id: "c", user_id: "u1", cache_key: KEY, kind: "line", note: "one line", place: null, about: null, created_at: "2026-12-02" },
    ];
    await loadNotes(KEY, "u1");
    expect(texts()).toEqual(["mine"]);
    expect(notesFor(KEY).line?.text).toBe("one line");
    expect(notesFor(KEY).ready).toBe(true);
  });

  it("adds, changes and removes a note", async () => {
    await loadNotes(KEY, "u1");
    await addNote(KEY, "u1", { text: "  Why so quickly? ", place: 36, about: "George Wickham" });
    expect(db.writes[0]).toEqual(["reader_notes.insert", { user_id: "u1", cache_key: KEY, kind: "note", note: "Why so quickly?", place: 36, about: "George Wickham" }]);
    const [n] = notesFor(KEY).notes;
    await changeNote(KEY, { ...n, text: "Too quickly.", place: 40 });
    expect(notesFor(KEY).notes[0]).toMatchObject({ id: n.id, text: "Too quickly.", place: 40, about: "George Wickham" });
    await removeNote(KEY, n.id);
    expect(texts()).toEqual([]);
  });

  it("changes nothing on screen when the account refuses", async () => {
    await loadNotes(KEY, "u1");
    await addNote(KEY, "u1", { text: "kept", place: 5, about: null });
    db.refuse = { message: "membership_required" };
    await expect(addNote(KEY, "u1", { text: "lost?", place: 6, about: null })).rejects.toMatchObject({ message: "membership_required" });
    await expect(removeNote(KEY, notesFor(KEY).notes[0].id)).rejects.toBeTruthy();
    expect(texts()).toEqual(["kept"]);
  });

  it("keeps one line per book: the second save changes the first", async () => {
    await loadNotes(KEY, "u1");
    await saveLine(KEY, "u1", "First impressions.");
    await saveLine(KEY, "u1", "First impressions, corrected.");
    expect(db.tables.reader_notes.filter((r) => r.kind === "line")).toHaveLength(1);
    expect(notesFor(KEY).line?.text).toBe("First impressions, corrected.");
    await saveLine(KEY, "u1", "  ");
    expect(notesFor(KEY).line).toBeNull();
    expect(db.tables.reader_notes).toHaveLength(0);
  });

  it("never shows one reader's notes to the next one on the same computer", async () => {
    await loadNotes(KEY, "u1");
    await addNote(KEY, "u1", { text: "private", place: 5, about: null });
    await loadNotes(KEY, null);
    expect(texts()).toEqual([]);
  });

  it("a save still on its way when the reader changes doesn't land on the next one's page", async () => {
    await loadNotes(KEY, "u1");
    await addNote(KEY, "u1", { text: "first", place: 1, about: null });
    const [first] = notesFor(KEY).notes;
    const late = [addNote(KEY, "u1", { text: "private", place: 5, about: null }), changeNote(KEY, { ...first, text: "changed" }), saveLine(KEY, "u1", "my line")];
    await Promise.all([loadNotes(KEY, "u2"), ...late]);
    expect(texts()).toEqual([]);
    expect(notesFor(KEY).line).toBeNull();
  });

  it("reads a book again after a failed load", async () => {
    db.refuse = { message: "offline" };
    await expect(loadNotes(KEY, "u1")).rejects.toBeTruthy();
    expect(notesFor(KEY).ready).toBe(false);
    db.refuse = null;
    db.tables.reader_notes = [{ id: "a", user_id: "u1", cache_key: KEY, kind: "note", note: "still here", place: 1, about: null, created_at: "2026-12-01" }];
    await loadNotes(KEY, "u1");
    expect(texts()).toEqual(["still here"]);
  });
});

const note = (id: string, place: number | null, createdAt: string) => ({ id, text: id, place, about: null, createdAt });
const events = [
  { id: "e3", position: 35, title: "Mr. Collins's Proposal" }, { id: "e1", position: 5, title: "Arrival at Netherfield" },
  { id: "e4", position: 61, title: "Darcy's Letter" },
] as unknown as PlotEvent[];
const cast = [
  { id: "c1", name: "Elizabeth Bennet", introducedAt: 1 }, { id: "c2", name: "George Wickham", introducedAt: 28 }, { id: "c3", name: "A nameless aunt" },
] as unknown as Character[];

describe("where a note sits in the book", () => {
  it("lists notes in reading order, older first at the same place, unplaced ones at the top", () => {
    const list = [note("late", 61, "2026-12-03"), note("b", 12, "2026-12-02"), note("a", 12, "2026-12-01"), note("old box", null, "2026-11-01")];
    expect(inReadingOrder(list).map((n) => n.id)).toEqual(["old box", "a", "b", "late"]);
  });

  it("names the last scene before a place, and none the reader hasn't reached", () => {
    expect(sceneBefore(events, 40, 40)).toBe("Mr. Collins's Proposal");
    expect(sceneBefore(events, 80, 40)).toBe("Mr. Collins's Proposal");
    expect(sceneBefore(events, 80, 100)).toBe("Darcy's Letter");
    expect(sceneBefore(events, 2, 40)).toBeNull();
  });

  it("offers only people met by then", () => {
    expect(peopleMet(cast, 20).map((c) => c.name)).toEqual(["Elizabeth Bennet", "A nameless aunt"]);
    expect(peopleMet(cast, 28)).toHaveLength(3);
  });

  it("knows the furthest place anything was written", () => {
    expect(furthestNote([note("a", 12, ""), note("b", 61, ""), note("c", null, "")])).toBe(61);
    expect(furthestNote([note("c", null, "")])).toBeNull();
  });
});
