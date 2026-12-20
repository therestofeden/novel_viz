import { describe, expect, it, vi } from "vitest";

import { emitShelfChanged, onShelfChanged } from "@/lib/shelf-events";

describe("shelf-events", () => {
  it("notifies other sources for the same book only", () => {
    const notes = vi.fn();
    const off = onShelfChanged("k1", "notes", notes);
    emitShelfChanged({ cacheKey: "k1", source: "chip" });
    emitShelfChanged({ cacheKey: "k2", source: "chip" }); // another book
    emitShelfChanged({ cacheKey: "k1", source: "notes" }); // its own event
    expect(notes).toHaveBeenCalledTimes(1);
    off();
    emitShelfChanged({ cacheKey: "k1", source: "chip" });
    expect(notes).toHaveBeenCalledTimes(1);
  });
});
