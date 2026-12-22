import { supabase } from "@/integrations/supabase/client";

/** What a reader has written on one book, in short: for the home page and the library. */
export interface NoteSummary {
  notes: number;
  lastNote: string | null;
  lastAbout: string | null;
  lastPlace: number | null;
  /** the furthest place anything was written */
  furthest: number | null;
  /** the one line to remember a finished book by */
  line: string | null;
}

/** By cache_key, or null when it can't be read: never "no notes" by mistake. */
export async function loadNoteSummaries(): Promise<Map<string, NoteSummary> | null> {
  const { data, error } = await supabase.rpc("my_note_summaries");
  if (error) return null;
  return new Map(
    (data ?? []).map((r) => [
      r.cache_key,
      { notes: r.notes, lastNote: r.last_note, lastAbout: r.last_about, lastPlace: r.last_place, furthest: r.furthest, line: r.line },
    ]),
  );
}
