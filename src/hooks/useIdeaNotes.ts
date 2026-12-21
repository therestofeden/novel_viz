import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useMembership } from "@/hooks/useMembership";
import { type IdeaMark, loadIdeaMarks, marksFor, saveIdeaMark, subscribe } from "@/lib/idea-notes";
import type { IdeaCard } from "@/lib/novel-types";

/** This reader's notes and stars on a book's ideas. See lib/idea-notes. */
export function useIdeaNotes(bookKey: string, cards: IdeaCard[] | undefined) {
  const { user, loading } = useAuth();
  const { openMembership } = useMembership();
  const userId = user?.id ?? null;
  const marks = useSyncExternalStore(subscribe, () => marksFor(bookKey));
  const claims = useMemo(() => new Map((cards ?? []).map((c) => [c.id, c.claim])), [cards]);
  const hasIdeas = claims.size > 0;

  useEffect(() => {
    if (loading || !hasIdeas) return;
    loadIdeaMarks(bookKey, userId, (id) => claims.get(id) ?? "").catch(() =>
      toast.error("Couldn't load your notes on this book's ideas. Please reload to try again."),
    );
  }, [bookKey, userId, loading, hasIdeas, claims]);

  const change = useCallback(
    (ideaId: string, patch: Partial<Pick<IdeaMark, "note" | "starred">>) => {
      const before = marksFor(bookKey)[ideaId];
      const next: IdeaMark = { ideaId, claim: claims.get(ideaId) ?? before?.claim ?? "", note: "", starred: false, ...before, ...patch };
      if (next.note === (before?.note ?? "") && next.starred === (before?.starred ?? false)) return;
      saveIdeaMark(bookKey, userId, next).catch((e: { message?: string }) => {
        if (/membership_required/.test(e?.message ?? "")) openMembership("notes");
        else toast.error(patch.note !== undefined ? "Couldn't save that note. It's still on screen; please try again." : "Couldn't save that star. Please try again.");
      });
    },
    [bookKey, userId, claims, openMembership],
  );
  const setNote = useCallback((ideaId: string, note: string) => change(ideaId, { note }), [change]);
  const toggleStar = useCallback((ideaId: string) => change(ideaId, { starred: !marksFor(bookKey)[ideaId]?.starred }), [bookKey, change]);

  return { marks, setNote, toggleStar, signedIn: !!userId };
}
