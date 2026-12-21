import { beforeEach, describe, expect, it } from "vitest";

import type { Character, PlotEvent, Relationship } from "@/lib/novel-types";
import {
  DEFAULT_PROGRESS,
  defaultView,
  loadView,
  maskRelationships,
  mayGiveAway,
  relationshipKnownAt,
  saveView,
  sceneLinks,
} from "@/lib/spoilers";

const ch = (id: string, introducedAt = 0) => ({ id, name: id, role: "supporting", laneId: "", description: "", introducedAt }) as Character;
const ev = (id: string, position: number, characterIds: string[]) => ({ id, laneId: "l", position, title: id, description: "", characterIds }) as PlotEvent;
const rel = (fromId: string, toId: string, extra: Partial<Relationship> = {}) =>
  ({ fromId, toId, type: "antagonistic", description: "what happens in the end", ...extra }) as Relationship;

describe("reading view", () => {
  beforeEach(() => window.localStorage.clear());

  it("holds spoilers back unless the book is finished", () => {
    expect(defaultView(false)).toEqual({ showAll: false, progress: DEFAULT_PROGRESS });
    expect(defaultView(true).showAll).toBe(true);
  });

  it("remembers the choice per book", () => {
    saveView("emma", { showAll: false, progress: 60 }, false);
    expect(loadView("emma", false)).toEqual({ showAll: false, progress: 60 });
    expect(loadView("persuasion", false)).toBeNull();
  });

  it("drops a mid-book position once the book is finished, but keeps a choice made afterwards", () => {
    saveView("emma", { showAll: false, progress: 60 }, false);
    expect(loadView("emma", true)).toBeNull();
    saveView("emma", { showAll: false, progress: 30 }, true);
    expect(loadView("emma", true)).toEqual({ showAll: false, progress: 30 });
  });

  it("ignores broken stored values", () => {
    window.localStorage.setItem("nv:spoilers:emma", "{nope");
    expect(loadView("emma", false)).toBeNull();
    window.localStorage.setItem("nv:spoilers:emma", JSON.stringify({ showAll: "yes", progress: 5 }));
    expect(loadView("emma", false)).toBeNull();
  });
});

describe("relationships", () => {
  const events = [ev("meet", 10, ["liz", "wickham"]), ev("elope", 82, ["liz", "wickham", "lydia"])];

  it("uses revealedAt when the map has it", () => {
    expect(relationshipKnownAt(rel("liz", "wickham", { revealedAt: 45 }), events)).toBe(45);
    expect(relationshipKnownAt(rel("liz", "wickham", { revealedAt: 0 }), events)).toBe(0);
  });

  it("falls back to the last shared event, then to the end of the book", () => {
    expect(relationshipKnownAt(rel("liz", "wickham"), events)).toBe(82);
    expect(relationshipKnownAt(rel("liz", "bennet"), events)).toBe(100);
  });

  it("masks what's ahead, keeps order, and hides nothing at 100", () => {
    const rels = [rel("liz", "wickham"), rel("liz", "lydia", { revealedAt: 5 })];
    const at25 = maskRelationships(rels, events, 25);
    expect(at25.map((r) => !!r.masked)).toEqual([true, false]);
    expect(at25[0].description).toBe("");
    expect(maskRelationships(rels, events, 82)[0].masked).toBeUndefined();
    expect(maskRelationships(rels, events, 100)).toBe(rels);
  });
});

describe("shared scenes", () => {
  it("links only the characters the map left alone, to who they share most scenes with", () => {
    const cast = [ch("liz"), ch("darcy"), ch("collins"), ch("nobody")];
    const events = [ev("a", 20, ["collins", "liz"]), ev("b", 30, ["collins", "liz", "darcy"]), ev("c", 40, ["nobody"])];
    const links = sceneLinks(cast, [rel("liz", "darcy")], events, 1);
    expect(links).toEqual([{ fromId: "collins", toId: "liz", scenes: 2, firstAt: 20 }]);
  });

  it("doesn't draw the same pair twice or invent people", () => {
    const links = sceneLinks([ch("a"), ch("b")], [], [ev("x", 10, ["a", "b", "ghost"])]);
    expect(links).toHaveLength(1);
  });
});

describe("mayGiveAway", () => {
  it("catches notes that name a fate", () => {
    expect(mayGiveAway("A gambler who is murdered by his son.")).toBe(true);
    expect(mayGiveAway("The witty second Bennet sister.")).toBe(false);
    expect(mayGiveAway("Studies the skills of a diplomat.")).toBe(false);
    expect(mayGiveAway(undefined)).toBe(false);
  });
});
