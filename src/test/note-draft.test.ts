import { beforeEach, describe, expect, it } from "vitest";
import { clearDraft, readDraft, saveDraft } from "@/lib/note-draft";

const KEY = "v3|sapiens||";
const draft = { text: "Half a thought", place: 40, about: "George Wickham" };

describe("an unfinished note", () => {
  beforeEach(() => localStorage.clear());

  it("is kept per book until it is saved", () => {
    saveDraft(KEY, draft);
    expect(readDraft(KEY)).toMatchObject(draft);
    expect(readDraft("other")).toBeNull();
    clearDraft(KEY);
    expect(readDraft(KEY)).toBeNull();
  });
  it("isn't kept when there is nothing in it", () => {
    saveDraft(KEY, draft);
    saveDraft(KEY, { ...draft, text: "  " });
    expect(readDraft(KEY)).toBeNull();
  });
  it("remembers that it was waiting for a sign-in, for a day", () => {
    saveDraft(KEY, { ...draft, waiting: true }, 1_000);
    expect(readDraft(KEY, 1_000 + 3_600_000)?.waiting).toBe(true);
    expect(readDraft(KEY, 1_000 + 25 * 3_600_000)?.waiting).toBe(false);
  });
  it("ignores anything unreadable", () => {
    localStorage.setItem(`nv:note-draft:${KEY}`, "{oops");
    expect(readDraft(KEY)).toBeNull();
  });
});
