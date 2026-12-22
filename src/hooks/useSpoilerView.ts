import { useCallback, useEffect, useRef, useState } from "react";

import { defaultView, loadView, saveView, type SpoilerView } from "@/lib/spoilers";

/**
 * How much of a novel is showing, remembered per book in this browser.
 * Starts held back; opens fully when the book is marked as read. Only a
 * choice the reader makes is saved, so a changed default still reaches them.
 */
export function useSpoilerView(bookKey: string | null, finished: boolean) {
  const [view, setView] = useState<SpoilerView>(() => loadView(bookKey, finished) ?? defaultView(finished));
  const latest = useRef({ bookKey, finished, view });
  latest.current = { bookKey, finished, view };

  useEffect(() => {
    setView(loadView(bookKey, finished) ?? defaultView(finished));
  }, [bookKey, finished]);

  const choose = useCallback((change: Partial<SpoilerView>) => {
    const next = { ...latest.current.view, ...change };
    latest.current.view = next;
    setView(next);
    saveView(latest.current.bookKey, next, latest.current.finished);
  }, []);

  const showEverything = useCallback(() => choose({ showAll: true }), [choose]);
  const hideSpoilers = useCallback(() => choose({ showAll: false }), [choose]);
  /** Moving the marker always means "hold back what comes after this". */
  const setProgress = useCallback((progress: number) => choose({ showAll: false, progress, placed: true }), [choose]);

  return {
    showAll: view.showAll,
    progress: view.progress,
    /** the reader said where they are; false while `progress` is only our starting guess */
    placed: view.placed === true,
    /** what the views draw up to */
    effectiveProgress: view.showAll ? 100 : view.progress,
    /** nothing is held back, by choice or because the marker is at the end */
    everything: view.showAll || view.progress >= 100,
    showEverything,
    hideSpoilers,
    setProgress,
  };
}
