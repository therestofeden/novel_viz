import { useEffect } from "react";
import { toast } from "sonner";

import { STATUS_WORD } from "@/components/ReadingStatusControl";
import { useAuth } from "@/hooks/useAuth";
import { clearPendingSave, readPendingSave } from "@/lib/pending-save";
import { addIfMissing } from "@/lib/shelf-lookup";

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
    addIfMissing(userId, save, "pending-save").then((result) => {
      if (result === "added") toast.success(`Saved ${save.title} to your shelf · ${STATUS_WORD[save.status]}`);
      // Someone who already had an account: their own status stands.
      else if (result === "there") toast(`${save.title} is already on your shelf.`);
      else toast.error(`Couldn't save ${save.title}. Please tap Save to shelf again.`);
    });
  }, [userId]);

  return null;
}
