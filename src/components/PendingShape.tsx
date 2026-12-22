import { useEffect } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { clearShapeDraft, keepForSignUp, saveShape, waitingShape } from "@/lib/shape-store";
import { track } from "@/lib/track";

/** Finishes a "Save my shape" that was interrupted by signing up. Renders nothing. */
export function PendingShape() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    const draft = waitingShape();
    if (!draft) return;
    // Taken off the list first, so a second mount can't save it twice.
    clearShapeDraft();
    saveShape(userId, draft)
      .then((message) => {
        toast.success(message);
        track("shape_saved", { answers: Object.keys(draft.answers).length, loved: draft.loved.length, signed_in: true });
      })
      .catch(() => {
        // Back in the browser and still waiting: the next visit tries again.
        keepForSignUp(draft);
        toast.error("Couldn't save your shape. It's still in this browser.");
      });
  }, [userId]);

  return null;
}
