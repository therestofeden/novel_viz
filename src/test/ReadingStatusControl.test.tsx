import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { ReadingStatusControl, statusPatch } from "@/components/ReadingStatusControl";

describe("ReadingStatusControl", () => {
  it("is a labelled radiogroup with one checked radio and a single tab stop", () => {
    render(<ReadingStatusControl value="reading" onChange={() => {}} title="Hunger" />);
    const group = screen.getByRole("radiogroup", { name: "Reading status for Hunger" });
    expect(group).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.textContent)).toEqual(["Want to read", "Reading", "Read"]);
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
  });

  it("has nothing checked when the book isn't on the shelf; the first option is the tab stop", () => {
    render(<ReadingStatusControl value={null} onChange={() => {}} title="Hunger" />);
    const radios = screen.getAllByRole("radio");
    expect(radios.every((r) => r.getAttribute("aria-checked") === "false")).toBe(true);
    expect(radios[0].tabIndex).toBe(0);
  });

  it("arrow keys move focus and wrap, without selecting (manual activation)", () => {
    const onChange = vi.fn();
    render(<ReadingStatusControl value="want" onChange={onChange} title="Hunger" />);
    const [want, reading, read] = screen.getAllByRole("radio");
    want.focus();
    fireEvent.keyDown(want, { key: "ArrowRight" });
    expect(document.activeElement).toBe(reading);
    fireEvent.keyDown(reading, { key: "ArrowRight" });
    expect(document.activeElement).toBe(read);
    fireEvent.keyDown(read, { key: "ArrowRight" });
    expect(document.activeElement).toBe(want);
    fireEvent.keyDown(want, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(read);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("selects directly: Reading -> Want to read in one step, never through Read", () => {
    const onChange = vi.fn();
    render(<ReadingStatusControl value="reading" onChange={onChange} title="Hunger" />);
    fireEvent.click(screen.getByRole("radio", { name: "Want to read" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("want");
  });

  it("clicking the checked option is a no-op", () => {
    const onChange = vi.fn();
    render(<ReadingStatusControl value="finished" onChange={onChange} title="Hunger" />);
    fireEvent.click(screen.getByRole("radio", { name: "Read" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("statusPatch", () => {
  const read = { status: "finished" as const, rating: 8, started_at: "2026-01-01T00:00:00Z", finished_at: "2026-02-01T00:00:00Z" };

  it("leaving Read clears the rating and finished_at; Reading keeps started_at", () => {
    expect(statusPatch(read, "reading")).toEqual({ status: "reading", rating: null, started_at: read.started_at, finished_at: null });
  });

  it("Want to read clears every date and the rating", () => {
    expect(statusPatch(read, "want")).toEqual({ status: "want", rating: null, started_at: null, finished_at: null });
  });

  it("moving to Read stamps both dates and keeps an existing rating", () => {
    const p = statusPatch({ status: "want", rating: null, started_at: null, finished_at: null }, "finished");
    expect(p.status).toBe("finished");
    expect(p.started_at).not.toBeNull();
    expect(p.finished_at).not.toBeNull();
  });
});
