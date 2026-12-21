import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CharacterNetwork } from "@/components/CharacterNetwork";
import { DnaTraits } from "@/components/DnaTraits";
import { EssayGate } from "@/components/EssayGate";
import { SpoilerStrip } from "@/components/SpoilerStrip";
import { TimelineView } from "@/components/TimelineView";
import { useSpoilerView } from "@/hooks/useSpoilerView";
import type { FictionAnalysis } from "@/lib/novel-types";

const BOOK = {
  bookType: "fiction",
  title: "Pride and Prejudice",
  author: "Jane Austen",
  confidence: "high",
  summary: "",
  explanation: "",
  lanes: [{ id: "l1", name: "Longbourn", description: "" }],
  characters: [
    { id: "liz", name: "Elizabeth Bennet", role: "protagonist", laneId: "l1", description: "The witty second sister.", introducedAt: 0 },
    { id: "wickham", name: "George Wickham", role: "antagonist", laneId: "l1", description: "A charming officer.", introducedAt: 15 },
    { id: "collins", name: "Mr. Collins", role: "supporting", laneId: "l1", description: "", introducedAt: 12 },
    { id: "late", name: "Late Arrival", role: "minor", laneId: "l1", description: "", introducedAt: 70 },
  ],
  relationships: [
    { fromId: "liz", toId: "wickham", type: "antagonistic", description: "She learns of his duplicity.", strength: 4 },
    { fromId: "liz", toId: "late", type: "family", description: "Cousins.", strength: 2 },
  ],
  events: [
    { id: "e1", laneId: "l1", position: 5, title: "The Assembly Ball", description: "A snub.", characterIds: ["liz"] },
    { id: "e2", laneId: "l1", position: 18, title: "Mr. Collins Proposes", description: "", characterIds: ["liz", "collins"] },
    { id: "e3", laneId: "l1", position: 82, title: "The Elopement", description: "Lydia runs off.", characterIds: ["liz", "wickham"] },
  ],
  dna: {
    signature: "",
    axes: [
      ["interiority", 65], ["plot_density", 45], ["time_linearity", 90], ["scale", 25], ["realism", 85], ["tonal_register", 80],
      ["prose_density", 60], ["moral_ambiguity", 40], ["character_vs_plot", 70], ["political_charge", 30],
      ["formal_experimentation", 35], ["ending_openness", 5],
    ].map(([id, score]) => ({ id, score, evidence: `evidence for ${id}` })),
  },
  recommendation: { title: "", author: "", similarity: 0, why: "", shared_axes: [], divergent_axes: [] },
} as unknown as FictionAnalysis;

const noop = () => {};

describe("DnaTraits", () => {
  it("swaps the ending tile for the next trait while spoilers are held back", () => {
    const { rerender } = render(<DnaTraits analysis={BOOK} hideEnding />);
    expect(screen.queryByText("evidence for ending_openness")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    rerender(<DnaTraits analysis={BOOK} />);
    expect(screen.getByText("evidence for ending_openness")).toBeTruthy();
  });
});

describe("TimelineView", () => {
  const view = (progress: number) =>
    render(
      <TimelineView
        analysis={BOOK}
        progress={progress}
        selectedEventId={null}
        onSelectEvent={noop}
        selectedCharacterId={null}
        onSelectCharacter={noop}
      />,
    );

  it("names every event the reader has reached, without a click", () => {
    view(25);
    expect(screen.getByText("The Assembly Ball")).toBeTruthy();
    expect(screen.getByText("Mr. Collins Proposes")).toBeTruthy();
    expect(screen.queryByText("The Elopement")).toBeNull();
    expect(screen.getByText(/1 more event after this point/)).toBeTruthy();
  });

  it("names them all at the end", () => {
    view(100);
    expect(screen.getByText("The Elopement")).toBeTruthy();
  });
});

describe("CharacterNetwork", () => {
  it("doesn't tell the end of a relationship early", () => {
    const { container, rerender } = render(<CharacterNetwork analysis={BOOK} progress={25} selectedCharacterId="liz" />);
    expect(container.textContent).not.toContain("duplicity");
    expect(container.textContent).not.toContain("Enemies");
    expect(container.textContent).not.toContain("Late Arrival");
    expect(container.textContent).toContain("Connected");
    rerender(<CharacterNetwork analysis={BOOK} progress={100} selectedCharacterId="liz" />);
    expect(container.textContent).toContain("Enemies");
    expect(container.textContent).toContain("Late Arrival");
  });

  it("shows full names and no machine wording", () => {
    const { container } = render(<CharacterNetwork analysis={BOOK} progress={100} />);
    expect(container.textContent).toContain("Mr. Collins");
    expect(container.textContent).not.toMatch(/force-directed|\bnodes\b|\bedges\b/i);
    expect(container.textContent).toContain("Share a scene"); // Collins has no relationship, only a scene
  });
});

describe("EssayGate", () => {
  it("waits for a tap while spoilers are held back", () => {
    render(<EssayGate held bookKey="x"><p>And then everyone dies.</p></EssayGate>);
    expect(screen.queryByText(/everyone dies/)).toBeNull();
    fireEvent.click(screen.getByText("Read it anyway"));
    expect(screen.getByText(/everyone dies/)).toBeTruthy();
  });
});

describe("SpoilerStrip", () => {
  beforeEach(() => window.localStorage.clear());
  const Harness = ({ finished = false }: { finished?: boolean }) => <SpoilerStrip view={useSpoilerView("pp", finished)} />;

  it("starts held back and remembers where the reader is", () => {
    const first = render(<Harness />);
    expect(screen.getByText("Spoilers hidden after 25%.")).toBeTruthy();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "60" } });
    first.unmount();
    render(<Harness />);
    expect(screen.getByText("Spoilers hidden after 60%.")).toBeTruthy();
  });

  it("opens by itself when the book is finished", () => {
    const { rerender } = render(<Harness />);
    rerender(<Harness finished />);
    expect(screen.getByText("Showing the whole book.")).toBeTruthy();
    fireEvent.click(screen.getByText("Hide spoilers"));
    expect(screen.getByText("Spoilers hidden after 25%.")).toBeTruthy();
  });
});

vi.stubGlobal("CSS", { escape: (s: string) => s });
