import { useEffect, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { loadNotes, notesFor, subscribeNotes } from "@/lib/reader-notes";

/** This reader's notes on one book. See lib/reader-notes. */
export function useReaderNotes(bookKey: string | null) {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const key = bookKey ?? "";
  const book = useSyncExternalStore(subscribeNotes, () => notesFor(key));

  useEffect(() => {
    if (loading || !key) return;
    loadNotes(key, userId).catch(() => toast.error("Couldn't load your notes. Please reload to try again."));
  }, [key, userId, loading]);

  return { ...book, userId, authLoading: loading };
}
