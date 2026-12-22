import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@/lib/track", () => ({ track: m.track }));

import { DrawYourShape } from "@/components/DrawYourShape";
import { SHAPE_BOOKS } from "@/lib/shape-books";

// jsdom has no PointerEvent, and without one a pointer has no position.
window.PointerEvent ??= class extends MouseEvent {} as typeof PointerEvent;

type Props = React.ComponentProps<typeof DrawYourShape>;
function draw(over: Partial<Props> = {}) {
  const props = { onChange: vi.fn(), onSave: vi.fn(), ...over };
  render(<MemoryRouter><DrawYourShape {...props} /></MemoryRouter>);
  return props;
}
const slider = () => screen.getByRole("slider") as HTMLInputElement;
const set = (v: number) => fireEvent.change(slider(), { target: { value: String(v) } });
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const suggested = () => screen.getAllByRole("link").map((a) => a.textContent);
const heading = (name: string | RegExp) => screen.getByRole("heading", { name });

beforeEach(() => vi.clearAllMocks());

describe("Draw your shape: the questions", () => {
  it("goes through the five, then shows a sentence and three books with a page", () => {
    const { onChange } = draw();
    const asked: string[] = [];
    for (const v of [90, 80, 85, 20, 85]) {
      asked.push(slider().labels![0].textContent!);
      set(v);
      const last = asked.length === 5;
      expect(screen.getByText(`${asked.length} of 5`)).toBeTruthy();
      tap(last ? "See my shape" : "Next");
    }
    expect(asked[0]).toBe("What mood do you like a book to leave you in?");
    expect(new Set(asked).size).toBe(5);
    expect(heading("You like light, small, realistic books that put people first and run straight through.")).toBeTruthy();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    for (const a of links) expect(SHAPE_BOOKS.some((b) => a.getAttribute("href") === `/book/${b.slug}`)).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith({ answers: { tonal_register: 90, character_vs_plot: 80, realism: 85, scale: 20, time_linearity: 85 }, loved: [], done: true });
    expect(m.track.mock.calls.map((c) => c[0])).toEqual(["shape_started", "shape_drawn"]);
  });

  it("shows books near the slider, and changes them as it moves", () => {
    draw();
    set(0);
    expect(screen.getByText(/Nineteen Eighty-Four/)).toBeTruthy();
    set(100);
    expect(screen.queryByText(/Nineteen Eighty-Four/)).toBeNull();
    expect(screen.getByText(/Pride and Prejudice/)).toBeTruthy();
    expect(slider().getAttribute("aria-valuetext")).toBe("Joyful");
  });

  it("lets them skip a question, and take an answer back", () => {
    const { onChange } = draw();
    tap("No preference");
    expect(heading("Story or people")).toBeTruthy();
    set(90);
    expect(screen.queryByRole("button", { name: "No preference" })).toBeNull();
    tap("Clear");
    expect(screen.getByRole("button", { name: "No preference" })).toBeTruthy();
    expect(onChange).toHaveBeenLastCalledWith({ answers: {}, loved: [], done: false });
  });

  it("with every question skipped, asks for books instead of pretending to know them", () => {
    draw();
    for (let i = 0; i < 4; i++) tap("No preference");
    tap("See my shape");
    expect(heading("You like a bit of everything.")).toBeTruthy();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Save my shape" })).toBeNull();
    expect(screen.getByRole("button", { name: "Add three books you loved" })).toBeTruthy();
  });
});

describe("Draw your shape: the circle", () => {
  const stops = () => within(screen.getByRole("group", { name: "The twelve qualities" })).getAllByRole("button");

  it("has all twelve; a tap opens one, and Next goes back to the questions", () => {
    draw();
    expect(stops()).toHaveLength(12);
    tap("Plain or rich");
    expect(heading("Plain or rich")).toBeTruthy();
    expect(screen.getByText("Optional")).toBeTruthy();
    set(90);
    tap("Next");
    expect(heading("Dark or light")).toBeTruthy();
  });

  it("works with the arrow keys, as one stop for the Tab key", () => {
    draw();
    expect(stops().filter((b) => b.tabIndex === 0).map((b) => b.getAttribute("aria-label"))).toEqual(["Dark or light"]);
    fireEvent.keyDown(stops()[5], { key: "ArrowRight" });
    expect(heading("Plain or rich")).toBeTruthy();
    expect(document.activeElement).toBe(stops()[6]);
    fireEvent.keyDown(stops()[6], { key: "End" });
    fireEvent.keyDown(stops()[11], { key: "ArrowDown" });
    expect(heading("Outside or inside")).toBeTruthy();
  });

  it("follows a finger round the rim, but leaves the middle alone so the page still scrolls", () => {
    draw();
    const ring = screen.getByRole("group", { name: "The twelve qualities" });
    ring.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 300 }) as DOMRect;
    const at = (deg: number, r: number) => ({ clientX: 150 + r * Math.sin((deg * Math.PI) / 180), clientY: 150 - r * Math.cos((deg * Math.PI) / 180), pointerId: 1 });
    fireEvent.pointerDown(ring, at(0, 140));
    expect(heading("Outside or inside")).toBeTruthy();
    fireEvent.pointerMove(ring, at(62, 140));
    expect(heading("Jumpy or straight")).toBeTruthy();
    fireEvent.pointerUp(ring, at(62, 140));
    fireEvent.pointerMove(ring, at(180, 140));
    expect(heading("Jumpy or straight")).toBeTruthy();
    fireEvent.pointerDown(ring, at(180, 40));
    expect(heading("Jumpy or straight")).toBeTruthy();
  });

  it("gives no examples for the ending", () => {
    draw();
    tap("Closed or open");
    expect(screen.getByText("No examples here: they would give endings away.")).toBeTruthy();
  });
});

describe("Draw your shape: three loved books", () => {
  const toResult = (first = 90) => { set(first); tap("Next"); for (let i = 0; i < 3; i++) tap("No preference"); tap("See my shape"); };

  it("makes the suggestions follow them, and never suggests one of them", () => {
    draw();
    toResult();
    const before = suggested();
    tap("Add three books you loved");
    const picks = ["Nineteen Eighty-Four", "The Great Gatsby", "Frankenstein"];
    expect(screen.getByRole("button", { name: "0 of 3" })).toHaveProperty("disabled", true);
    for (const p of picks) tap(p);
    // a fourth is ignored until one is let go
    tap("The Hobbit");
    expect(screen.getByRole("button", { name: "The Hobbit" }).getAttribute("aria-pressed")).toBe("false");
    tap("See my shape");
    expect(heading("You said you like light books. The ones you loved are dark.")).toBeTruthy();
    expect(suggested()).not.toEqual(before);
    for (const p of picks) expect(suggested().join()).not.toContain(p);
  });

  it("keeps the picks while turning to other books, and says they go on the shelf", async () => {
    const { onSave } = draw();
    toResult();
    tap("Add three books you loved");
    tap("The Hobbit");
    tap("Other books");
    expect(screen.queryByRole("button", { name: "The Hobbit" })).toBeNull();
    tap("Emma");
    tap("Dune");
    tap("See my shape");
    expect(screen.getByText("Your three books go on your shelf too.")).toBeTruthy();
    await act(async () => tap("Save my shape"));
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ answers: { tonal_register: 90 }, loved: expect.arrayContaining(["the-hobbit", "emma", "dune"]), done: true });
  });

  it("going back without choosing three changes nothing", () => {
    const { onChange } = draw();
    toResult();
    tap("Add three books you loved");
    tap("The Hobbit");
    tap("Back");
    expect(heading("You like light books.")).toBeTruthy();
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ loved: [] }));
  });
});

describe("Draw your shape: coming back", () => {
  const answers = { tonal_register: 10 };

  it("opens on the shape they drew last time, and lets them change it", () => {
    draw({ initial: { answers, loved: [], done: true } });
    expect(heading("You like dark books.")).toBeTruthy();
    tap("Change my shape");
    expect(slider().value).toBe("10");
    expect(m.track).not.toHaveBeenCalled();
  });

  it("carries on with the questions when they stopped half way", () => {
    draw({ initial: { answers, loved: [], done: false } });
    expect(slider().value).toBe("10");
    expect(screen.getByText("1 of 5")).toBeTruthy();
  });

  it("for a reader with a library: no books asked, none suggested twice, and a way out", () => {
    const onCancel = vi.fn();
    draw({ initial: { answers, loved: [], done: true } });
    const first = suggested()[0]!;
    const title = SHAPE_BOOKS.find((b) => first.startsWith(b.title))!.title;
    document.body.innerHTML = "";
    draw({ initial: { answers, loved: [], done: true }, haveTitles: [title], askForBooks: false, onCancel });
    expect(suggested().some((t) => t!.startsWith(title))).toBe(false);
    expect(screen.queryByRole("button", { name: /three books/ })).toBeNull();
    tap("Cancel");
    expect(onCancel).toHaveBeenCalled();
  });

  it("stays put and says so when saving fails", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("no"));
    draw({ initial: { answers, loved: [], done: true }, onSave });
    await act(async () => tap("Save my shape"));
    expect(screen.getByRole("alert").textContent).toBe("Couldn't save your shape. Try again.");
    expect(screen.getByRole("button", { name: "Save my shape" })).toHaveProperty("disabled", false);
  });
});
