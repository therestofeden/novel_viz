import { useEffect } from "react";
import { toast } from "sonner";

import { findShelfRow, type ShelfBookLookupRow } from "@/components/ShelfChip";
import { STATUS_WORD } from "@/components/ReadingStatusControl";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { clearPendingSave, readPendingSave } from "@/lib/pending-save";
import { emitShelfChanged } from "@/lib/shelf-events";
import { track } from "@/lib/track";

/** Finishes a "Save to shelf" that was interrupted by signing up. Renders nothing. */
export function PendingSave() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    const save = readPendingSave();
    if (!save) return;
    // Taken off the list first, so a second mount can't save it twice.
    clearPendingSave();
    (async () => {
      const failed = () => toast.error(`Couldn't save ${save.title}. Please tap Save to shelf again.`);
      const { data: shelves } = await supabase
        .from("shelves")
        .select("id")
        .eq("user_id", userId)
        .eq("is_default", true)
        .limit(1);
      const shelfId = shelves?.[0]?.id;
      if (!shelfId) return failed();
      const { data: rows, error: readError } = await supabase
        .from("shelf_books")
        .select("id, cache_key, title, author, status, rating, started_at, finished_at, note")
        .eq("shelf_id", shelfId);
      if (readError) return failed();
      const have = findShelfRow((rows as ShelfBookLookupRow[] | null) ?? [], save.title, save.author, save.cacheKey);
      if (have) {
        // Someone who already had an account: their own status stands.
        toast(`${save.title} is already on your shelf.`);
        return;
      }
      const now = new Date().toISOString();
      const { error } = await supabase.from("shelf_books").insert({
        user_id: userId,
        shelf_id: shelfId,
        cache_key: save.cacheKey,
        title: save.title,
        author: save.author,
        status: save.status,
        started_at: save.status === "want" ? null : now,
        finished_at: save.status === "finished" ? now : null,
      });
      if (error) return failed();
      emitShelfChanged({ cacheKey: save.cacheKey, source: "pending-save" });
      track("shelf_add", { status: save.status });
      toast.success(`Saved ${save.title} to your shelf · ${STATUS_WORD[save.status]}`);
    })();
  }, [userId]);

  return null;
}
