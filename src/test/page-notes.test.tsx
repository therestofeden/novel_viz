import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  user: null as null | { id: string },
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
  membership: { loading: false, paywall: false, isMember: false, openMembership: vi.fn() },
}));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/lib/track", () => ({ track: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: m.user, loading: false }) }));
vi.mock("@/hooks/useMembership", () => ({ useMembership: () => m.membership }));
vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);

import { CharacterNetwork } from "@/components/CharacterNetwork";
import Auth from "@/pages/Auth";
import { PageNotes } from "@/components/notes/PageNotes";
import { NotesAside, NotesSection } from "@/components/notes/NotesSection";
import { useSpoilerView } from "@/hooks/useSpoilerView";
import { readDraft } from "@/lib/note-draft";
import { resetReaderNotes } from "@/lib/reader-notes";
import type { FictionAnalysis, NovelAnalysis } from "@/lib/novel-types";
import { db } from "./fake-db";

const KEY = "v3|pride and prejudice|jane austen|";
const BOOK = {
  bookType: "fiction", title: "Pride and Prejudice", author: "Jane Austen", confidence: "high", summary: "", explanation: "",
  lanes: [{ id: "l1", name: "Longbourn", description: "" }],
  characters: [
    { id: "liz", name: "Elizabeth Bennet", role: "protagonist", laneId: "l1", description: "The witty second sister.", introducedAt: 0 },
    { id: "wickham", name: "George Wickham", role: "antagonist", laneId: "l1", description: "A charming militia officer.", introducedAt: 15 },
    { id: "late", name: "Georgiana Darcy", role: "minor", laneId: "l1", description: "", introducedAt: 70 },
  ],
  relationships: [],
  events: [
    { id: "e1", laneId: "l1", position: 5, title: "The Assembly Ball", description: "", characterIds: ["liz"] },
    { id: "e3", laneId: "l1", position: 82, title: "The Elopement", description: "", characterIds: ["liz", "wickham"] },
  ],
} as unknown as FictionAnalysis;
const ESSAY = { bookType: "nonfiction", title: "Sapiens", author: "Yuval Noah Harari", ideaCards: [], argumentPillars: [] } as unknown as NovelAnalysis;

function Page({ book, finished, aside }: { book: NovelAnalysis; finished?: boolean; aside?: boolean }) {
  const view = useSpoilerView(KEY, !!finished);
  const [person, setPerson] = useState<string | null>(null);
  return (
    <PageNotes analysis={book} cacheKey={KEY} view={view} finished={!!finished} selectedCharacterId={person}>
      <output data-testid="marker">{view.showAll ? "all" : view.progress}</output>
      {book === BOOK && <CharacterNetwork analysis={BOOK} progress={view.effectiveProgress} selectedCharacterId={person} onSelectCharacter={setPerson} />}
      <button type="button" onClick={() => setPerson("wickham")}>pick Wickham</button>
      {aside ? <NotesAside /> : <NotesSection />}
    </PageNotes>
  );
}
const Where = () => <output data-testid="where">{useLocation().pathname + useLocation().search}</output>;
const tree = (props: Partial<Parameters<typeof Page>[0]> = {}, at = "/book/pride-and-prejudice") => (
  <MemoryRouter initialEntries={[at]}>
    <Where />
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="*" element={<Page book={BOOK} {...props} />} />
    </Routes>
  </MemoryRouter>
);
const page = async (...args: Parameters<typeof tree>) => {
  const r = render(tree(...args));
  await act(async () => {});
  return r;
};
const pen = () => fireEvent.click(screen.getByRole("button", { name: "Write a note" }));
const sheet = () => screen.getByRole("dialog", { name: /note$/i });
const type = (text: string) => fireEvent.change(within(sheet()).getByLabelText("Your note"), { target: { value: text } });
const save = (name = "Save note") => fireEvent.click(within(sheet()).getByRole("button", { name }));
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
const saved = () => db.tables.reader_notes ?? [];
const seed = (rows: Record<string, unknown>[]) =>
  (db.tables.reader_notes = rows.map((r, i) => ({ id: `s${i}`, user_id: "u1", cache_key: KEY, kind: "note", place: null, about: null, created_at: `2026-12-0${i + 1}`, ...r })));

describe("notes on a book's page", () => {
  beforeEach(() => {
    localStorage.clear(); vi.clearAllMocks(); resetReaderNotes(); db.reset();
    db.tables.shelves = [{ id: "shelf", user_id: "u1", is_default: true }];
    db.tables.shelf_books = [{ id: "b1", shelf_id: "shelf", cache_key: KEY, title: "Pride and Prejudice", author: "Jane Austen", status: "reading" }];
    m.user = { id: "u1" };
    Object.assign(m.membership, { paywall: false, isMember: false });
  });

  it("pen, type, save: the note carries the reader's place", async () => {
    await page();
    pen();
    expect(within(sheet()).getByText(/after “The Assembly Ball”/)).toBeInTheDocument();
    type("Everyone talks about money.");
    save();
    await closed();
    expect(saved()).toEqual([expect.objectContaining({ user_id: "u1", cache_key: KEY, note: "Everyone talks about money.", place: 25, about: null })]);
    expect(screen.getByRole("region", { name: "Your notes" })).toHaveTextContent("Everyone talks about money.");
    expect(screen.getByRole("status", { name: "Note saved" })).toHaveTextContent("See all notes");
  });

  it("is about whoever is open on the map, and shows first in their panel", async () => {
    await page();
    fireEvent.click(screen.getByText("pick Wickham"));
    fireEvent.click(await screen.findByRole("button", { name: "Add a note about George Wickham" }));
    expect(within(sheet()).getByRole("button", { name: "George Wickham" })).toHaveAttribute("aria-pressed", "true");
    type("Why so quickly?");
    save();
    await closed();
    expect(saved()[0]).toMatchObject({ about: "George Wickham" });
    const mine = screen.getAllByRole("button", { name: /Why so quickly\?/ })[0];
    const theirs = screen.getByText("A charming militia officer.");
    expect(mine.compareDocumentPosition(theirs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("offers only people the reader has met by that point", async () => {
    await page();
    pen();
    expect(within(sheet()).queryByRole("button", { name: "Georgiana Darcy" })).toBeNull();
    fireEvent.change(within(sheet()).getByLabelText("Where in the book"), { target: { value: "75" } });
    expect(within(sheet()).getByRole("button", { name: "Georgiana Darcy" })).toBeInTheDocument();
    expect(within(sheet()).queryByText(/The Elopement/)).toBeNull();
  });

  it("a note further on moves the marker, and says so; an earlier one doesn't", async () => {
    await page();
    pen(); type("Early on."); fireEvent.change(within(sheet()).getByLabelText("Where in the book"), { target: { value: "10" } });
    save(); await closed();
    expect(screen.getByTestId("marker")).toHaveTextContent("25");
    pen(); type("The letter."); fireEvent.change(within(sheet()).getByLabelText("Where in the book"), { target: { value: "61" } });
    expect(within(sheet()).getByText(/also moves “You are at” to 61%/)).toBeInTheDocument();
    save(); await closed();
    expect(screen.getByTestId("marker")).toHaveTextContent("61");
  });

  it("on a new device the marker starts at the furthest note, unless the reader has set it there", async () => {
    seed([{ note: "a", place: 61 }, { note: "b", place: 12 }]);
    const first = await page();
    expect(screen.getByTestId("marker")).toHaveTextContent("61");
    first.unmount();
    localStorage.setItem(`nv:spoilers:${KEY}`, JSON.stringify({ showAll: false, progress: 30, finished: false }));
    await page();
    expect(screen.getByTestId("marker")).toHaveTextContent("30");
  });

  it("never turns spoilers back on for someone reading with everything showing", async () => {
    await page({ finished: true });
    expect(screen.getByTestId("marker")).toHaveTextContent("all");
    pen();
    expect(within(sheet()).getByText(/At the end/)).toBeInTheDocument();
    type("Done."); save(); await closed();
    expect(screen.getByTestId("marker")).toHaveTextContent("all");
    expect(saved()[0]).toMatchObject({ place: 100 });
  });

  it("puts a book that isn't in the library there as Reading, and says so", async () => {
    db.tables.shelf_books = [];
    await page();
    pen(); type("New book."); save(); await closed();
    expect(await screen.findByText(/in your library as Reading/)).toBeInTheDocument();
    expect(db.tables.shelf_books).toEqual([expect.objectContaining({ cache_key: KEY, status: "reading", user_id: "u1" })]);
  });

  it("keeps the words when saving fails", async () => {
    await page();
    pen(); type("Don't lose me.");
    db.refuse = { message: "offline" };
    save();
    await waitFor(() => expect(m.toast.error).toHaveBeenCalled());
    expect(within(sheet()).getByLabelText("Your note")).toHaveValue("Don't lose me.");
  });

  it("keeps an unfinished note when the sheet is closed", async () => {
    await page();
    pen(); type("Half a thought");
    fireEvent.click(within(sheet()).getByRole("button", { name: "Close" })); await closed();
    pen();
    expect(within(sheet()).getByLabelText("Your note")).toHaveValue("Half a thought");
  });

  it("closing puts the keyboard back where it was", async () => {
    await page();
    const button = screen.getByRole("button", { name: "Write a note" });
    button.focus();
    fireEvent.click(button);
    expect(within(sheet()).getByLabelText("Your note")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" }); await closed();
    await waitFor(() => expect(button).toHaveFocus());
  });

  it("signed out: the note waits through sign-up and is saved once", async () => {
    m.user = null;
    const first = await page();
    pen(); type("Before I had an account."); save("Sign in to save");
    expect(screen.getByTestId("where")).toHaveTextContent("/auth?next=%2Fbook%2Fpride-and-prejudice");
    expect(screen.getByText(/your note on Pride and Prejudice is saved/)).toBeInTheDocument();
    expect(saved()).toHaveLength(0);
    first.unmount();
    m.user = { id: "u1" };
    const second = await page();
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0]).toMatchObject({ note: "Before I had an account.", place: 25 });
    expect(readDraft(KEY)).toBeNull();
    second.unmount();
    resetReaderNotes();
    await page();
    expect(saved()).toHaveLength(1);
  });

  it("edits and deletes, and a deleted note can come back", async () => {
    seed([{ note: "Tells his life story.", place: 20, about: "George Wickham" }]);
    await page();
    fireEvent.click(screen.getByRole("button", { name: /Tells his life story/ }));
    expect(sheet()).toHaveAccessibleName("Edit note");
    type("Tells it too quickly."); save(); await closed();
    expect(saved()[0]).toMatchObject({ note: "Tells it too quickly.", place: 20, about: "George Wickham" });
    fireEvent.click(screen.getByRole("button", { name: /too quickly/ }));
    fireEvent.click(within(sheet()).getByRole("button", { name: "Delete" })); await closed();
    expect(saved()).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0]).toMatchObject({ note: "Tells it too quickly.", place: 20, about: "George Wickham" });
  });

  it("lists every note in reading order, with where the reader is", async () => {
    seed([{ note: "third", place: 24 }, { note: "first", place: 3 }, { note: "second", place: 12 }]);
    localStorage.setItem(`nv:spoilers:${KEY}`, JSON.stringify({ showAll: false, progress: 40, finished: false }));
    await page();
    fireEvent.click(screen.getByRole("button", { name: "See all 3" }));
    const all = screen.getByRole("dialog", { name: "Your notes" });
    expect(all.textContent).toMatch(/first.*second.*third.*You are here, at 40%/);
  });

  it("a book of ideas has no marker and no cast to choose from", async () => {
    await page({ book: ESSAY });
    pen();
    expect(within(sheet()).queryByLabelText("Where in the book")).toBeNull();
    expect(within(sheet()).queryByText("About")).toBeNull();
    type("Myths."); save(); await closed();
    expect(saved()[0]).toMatchObject({ place: null, about: null });
  });

  it("on a computer, the panel beside the map writes about whoever is picked", async () => {
    await page({ aside: true });
    const panel = screen.getByRole("region", { name: "Your notes" });
    fireEvent.click(screen.getByText("pick Wickham"));
    expect(panel).toHaveTextContent("George Wickham, at 25%");
    fireEvent.change(within(panel).getByLabelText(/George Wickham/), { target: { value: "Charming. Too charming?" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0]).toMatchObject({ about: "George Wickham", place: 25 });
    await waitFor(() => expect(within(panel).getByLabelText(/George Wickham/)).toHaveValue(""));
  });

  it("with the paywall on, a non-member sees their notes and the way in, but can't write", async () => {
    Object.assign(m.membership, { paywall: true });
    seed([{ note: "Written before.", place: 5 }]);
    await page();
    expect(screen.getByText("Written before.")).toBeInTheDocument();
    pen();
    expect(m.membership.openMembership).toHaveBeenCalledWith("notes");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens the sheet straight away when home asks for it, once", async () => {
    await page({}, "/book/pride-and-prejudice?note=1");
    expect(sheet()).toHaveAccessibleName("New note");
    expect(screen.getByTestId("where").textContent).toBe("/book/pride-and-prejudice");
  });
});
