import { describe, expect, it } from "vitest";

import { boxOf, frame, initials, nameLines, separate, spread } from "@/lib/network-layout";
import { tokenOverlap } from "@/lib/token-overlap";

describe("initials", () => {
  it("skips titles, so three different people don't all read MR", () => {
    expect(initials("Mr. Collins")).toBe("C");
    expect(initials("Mrs. Bennet")).toBe("B");
    expect(initials("Lady Catherine de Bourgh")).toBe("CB");
    expect(initials("Elizabeth Bennet")).toBe("EB");
    expect(initials("Aureliano (VI)")).toBe("A");
    expect(initials("Úrsula Iguarán")).toBe("ÚI");
    expect(initials("The King")).toBe("TK");
    expect(initials("")).toBe("");
  });
});

describe("nameLines", () => {
  it("wraps without cutting anything off", () => {
    expect(nameLines("Colonel Aureliano Buendía")).toEqual(["Colonel", "Aureliano", "Buendía"]);
    expect(nameLines("Jane Bennet")).toEqual(["Jane Bennet"]);
  });
});

describe("separate", () => {
  for (const [label, W, H, m] of [
    ["desktop", 900, 600, { fontSize: 12.5, lineHeight: 14.5, charWidth: 0.57 }],
    ["phone", 540, 760, { fontSize: 17, lineHeight: 19, charWidth: 0.57 }],
  ] as const) {
    it(`leaves no name under a neighbour with a full cast of fourteen (${label})`, () => {
      const nodes = Array.from({ length: 14 }, (_, i) => ({
        x: W / 2 + (i % 4) * 9,
        y: H / 2 + (i % 5) * 7,
        r: i === 0 ? 34 : i < 4 ? 28 : 22,
        lines: nameLines(["Colonel Aureliano Buendía", "Remedios the Beauty", "Meme", "Fernanda del Carpio"][i % 4]),
      }));
      separate(nodes, m, W, H);
      const boxes = nodes.map((n) => boxOf(n, m));
      for (let i = 0; i < boxes.length; i++) {
        expect(boxes[i].left).toBeGreaterThanOrEqual(-0.5);
        expect(boxes[i].right).toBeLessThanOrEqual(W + 0.5);
        expect(boxes[i].top).toBeGreaterThanOrEqual(-0.5);
        expect(boxes[i].bottom).toBeLessThanOrEqual(H + 0.5);
        for (let j = i + 1; j < boxes.length; j++) {
          const ox = Math.min(boxes[i].right, boxes[j].right) - Math.max(boxes[i].left, boxes[j].left);
          const oy = Math.min(boxes[i].bottom, boxes[j].bottom) - Math.max(boxes[i].top, boxes[j].top);
          expect(ox > 1 && oy > 1).toBe(false);
        }
      }
    });
  }
});

describe("tokenOverlap", () => {
  it("doesn't match a book with no author to every search", () => {
    expect(tokenOverlap(["fourth", "wing"], "dhammapada ")).toBe(0);
  });
  it("still forgives small slips", () => {
    expect(tokenOverlap(["love", "at", "the", "time"], "love in the time of cholera gabriel garcia marquez")).toBeGreaterThanOrEqual(0.6);
  });
});

describe("spread and frame", () => {
  const m = { fontSize: 12.5, lineHeight: 14.5, charWidth: 0.57 };
  const people = () => [
    { x: 400, y: 280, r: 30, lines: ["Elizabeth"] },
    { x: 480, y: 300, r: 24, lines: ["Jane"] },
    { x: 430, y: 380, r: 24, lines: ["Mr. Darcy"] },
  ];
  it("uses more of the canvas without pushing anyone outside it", () => {
    const n = spread(people(), m, 900, 600);
    expect(Math.max(...n.map((p) => p.x)) - Math.min(...n.map((p) => p.x))).toBeGreaterThan(100);
    for (const b of n.map((p) => boxOf(p, m))) {
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.right).toBeLessThanOrEqual(900);
      expect(b.top).toBeGreaterThanOrEqual(0);
      expect(b.bottom).toBeLessThanOrEqual(600);
    }
  });
  it("centres the people who are on the map", () => {
    const [one] = people();
    const v = frame([one], m, 900, 600);
    expect(one.x * v.scale + v.dx).toBeCloseTo(450, 5);
    expect(v.scale).toBeLessThanOrEqual(1.35);
    expect(frame([], m, 900, 600)).toEqual({ scale: 1, dx: 0, dy: 0 });
  });
});
