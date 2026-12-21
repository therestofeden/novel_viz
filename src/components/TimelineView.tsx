import { useEffect, useMemo, useRef, useState } from "react";
import { Character, FictionAnalysis, PlotEvent, laneColor } from "@/lib/novel-types";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

interface Props {
  analysis: FictionAnalysis;
  /** 0–100 spoiler frontier. Events past this are masked. */
  progress: number;
  selectedEventId: string | null;
  onSelectEvent: (event: PlotEvent | null) => void;
  /** When a character is selected from the network, filter events to those featuring them. */
  selectedCharacterId: string | null;
  onSelectCharacter: (id: string | null) => void;
}

/* ---- Layout constants ---- */
const LEFT_GUTTER = 180;        // reserved area for lane label
const RIGHT_PAD = 24;
const TOP_PAD = 64;             // ruler + headroom
const BOTTOM_PAD = 56;
const LANE_HEIGHT = 110;        // generous so stacks fit
const EVENT_R = 11;             // room for the event's number
const STACK_STEP = 26;          // vertical offset per stacked event
const MIN_X_GAP = 28;           // px below which two events collide
const VIEW_W = 1180;

/** Some maps store a bare number, which read as "5% · 1". */
function chapterText(ref: string | undefined): string | null {
  const t = ref?.trim();
  if (!t) return null;
  return /^\d+([\u2013-]\d+)?$/.test(t) ? `Chapter ${t}` : t;
}

export const TimelineView = ({
  analysis,
  progress,
  selectedEventId,
  onSelectEvent,
  selectedCharacterId,
  onSelectCharacter,
}: Props) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [activeLane, setActiveLane] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 30);
    return () => clearTimeout(t);
  }, [analysis]);

  const PLOT_W = VIEW_W - LEFT_GUTTER - RIGHT_PAD;

  const laneIndex = useMemo(() => {
    const map = new Map<string, number>();
    analysis.lanes.forEach((l, i) => map.set(l.id, i));
    return map;
  }, [analysis.lanes]);

  const charById = useMemo(() => {
    const m = new Map<string, Character>();
    analysis.characters.forEach((c) => m.set(c.id, c));
    return m;
  }, [analysis.characters]);

  const sortedEvents = useMemo(
    () => [...analysis.events].sort((a, b) => a.position - b.position),
    [analysis.events],
  );

  const totalH = TOP_PAD + analysis.lanes.length * LANE_HEIGHT + BOTTOM_PAD;

  const isSpoiler = (pos: number) => pos > progress + 0.1;

  const visibleEventIds = useMemo(() => {
    const s = new Set<string>();
    analysis.events.forEach((e) => {
      if (isSpoiler(e.position)) return;
      if (selectedCharacterId && !e.characterIds.includes(selectedCharacterId)) return;
      s.add(e.id);
    });
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis.events, progress, selectedCharacterId]);

  const xFor = (pos: number) =>
    LEFT_GUTTER + (Math.max(0, Math.min(100, pos)) / 100) * PLOT_W;

  const laneCenterY = (laneId: string) => {
    const idx = laneIndex.get(laneId) ?? 0;
    return TOP_PAD + idx * LANE_HEIGHT + LANE_HEIGHT / 2;
  };

  /**
   * For each event compute (x, y) with collision stacking within its lane.
   * Sort by position; if next event's x is within MIN_X_GAP of any unresolved
   * neighbor, push to next stack row (alternating up/down from lane center).
   */
  const eventLayout = useMemo(() => {
    type P = { e: PlotEvent; x: number; y: number; row: number };
    const out = new Map<string, P>();
    analysis.lanes.forEach((lane) => {
      const center = laneCenterY(lane.id);
      const inLane = sortedEvents.filter((e) => e.laneId === lane.id);
      // For each event, find smallest non-negative row not used by a neighbor within MIN_X_GAP
      const placed: { x: number; row: number }[] = [];
      inLane.forEach((e) => {
        const x = xFor(e.position);
        const used = new Set<number>();
        for (let i = placed.length - 1; i >= 0; i--) {
          if (Math.abs(placed[i].x - x) < MIN_X_GAP) used.add(placed[i].row);
          else break; // sorted by x ascending — earlier ones will be even further
        }
        let row = 0;
        // sequence 0, -1, 1, -2, 2, ...
        for (let k = 0; k < 20; k++) {
          const candidates = k === 0 ? [0] : [-k, k];
          let found: number | null = null;
          for (const c of candidates) {
            if (!used.has(c)) {
              found = c;
              break;
            }
          }
          if (found !== null) {
            row = found;
            break;
          }
        }
        placed.push({ x, row });
        out.set(e.id, { e, x, y: center + row * STACK_STEP, row });
      });
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortedEvents, analysis.lanes]);

  const selectedEvent = useMemo(
    () => sortedEvents.find((e) => e.id === selectedEventId) || null,
    [sortedEvents, selectedEventId],
  );

  // Sparkline density per 5% bucket
  const density = useMemo(() => {
    const buckets = new Array(20).fill(0);
    sortedEvents.forEach((e) => {
      const idx = Math.min(19, Math.max(0, Math.floor(e.position / 5)));
      buckets[idx] += 1;
    });
    const max = Math.max(1, ...buckets);
    return buckets.map((v) => v / max);
  }, [sortedEvents]);

  const handleSelect = (e: PlotEvent) => {
    if (isSpoiler(e.position)) return;
    onSelectEvent(selectedEventId === e.id ? null : e);
  };

  /** From the drawing: also bring the event's entry in the list into view. */
  const selectFromCanvas = (e: PlotEvent) => {
    handleSelect(e);
    if (selectedEventId !== e.id && !isSpoiler(e.position)) {
      listRef.current?.querySelector(`[data-event="${CSS.escape(e.id)}"]`)?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    }
  };
  const stepEvent = (dir: 1 | -1) => {
    const navigable = sortedEvents.filter((e) => visibleEventIds.has(e.id));
    if (navigable.length === 0) return;
    const idx = selectedEvent ? navigable.findIndex((e) => e.id === selectedEvent.id) : -1;
    const nextIdx =
      idx === -1
        ? dir === 1
          ? 0
          : navigable.length - 1
        : (idx + dir + navigable.length) % navigable.length;
    handleSelect(navigable[nextIdx]);
  };

  // A storyline's name can be the spoiler ("Lydia and Wickham"), so it stays
  // unnamed until the reader reaches its first event.
  const laneReached = (laneId: string) =>
    progress >= 100 || analysis.events.some((e) => e.laneId === laneId && !isSpoiler(e.position));
  const reachedLanes = analysis.lanes.filter((l) => laneReached(l.id));

  const aheadCount = analysis.events.filter((e) => isSpoiler(e.position)).length;

  const selectedCharName = selectedCharacterId
    ? charById.get(selectedCharacterId)?.name
    : null;

  // Guard: if the analysis has no lanes or events, the book is too new/sparse for a
  // full timeline. Show a friendly empty state rather than a blank/broken canvas.
  if (analysis.lanes.length === 0 || analysis.events.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
        <p className="font-serif text-base italic text-foreground/70">
          We don't have a timeline for{" "}
          <span className="not-italic font-semibold">{analysis.title}</span> yet.
        </p>
        <p className="text-xs text-muted-foreground max-w-sm">
          Searching again with the author's name, for example "Pale Fire by Vladimir Nabokov", often gives a fuller map.
        </p>
      </div>
    );
  }

  return (
    <div className="relative space-y-5">
      {/* ===== Top bar ===== */}
      <div className="flex flex-wrap items-center justify-between gap-3 ink-border-b pb-3">
        <div className="min-w-0">
          <h3 className="font-serif text-xl leading-tight md:text-2xl">What happens when</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {visibleEventIds.size} of {analysis.events.length} events
            {reachedLanes.length > 1 && `, ${reachedLanes.length} storylines`}
          </p>
        </div>

        <div className="flex items-center">
          <button
            onClick={() => stepEvent(-1)}
            className="ink-border flex h-11 w-11 items-center justify-center border-r-0 bg-card text-foreground hover:bg-foreground/10 md:h-9 md:w-9"
            aria-label="Previous event"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => stepEvent(1)}
            className="ink-border flex h-11 w-11 items-center justify-center bg-card text-foreground hover:bg-foreground/10 md:h-9 md:w-9"
            aria-label="Next event"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {selectedCharName && (
        <div className="meta inline-flex items-center gap-2 ink-border bg-accent px-3 py-1.5 text-accent-foreground">
          Filtering by {selectedCharName}
          <button
            onClick={() => onSelectCharacter(null)}
            className="hover:opacity-70"
            aria-label="Clear character filter"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* ===== Storyline filter: only when there is more than one ===== */}
      <div className={cn("flex flex-wrap gap-0", reachedLanes.length < 2 && "hidden")}>
        <button
          onClick={() => setActiveLane(null)}
          className={cn(
            "meta px-3 py-1.5 ink-border border-r-0 transition-colors",
            !activeLane
              ? "bg-foreground text-background"
              : "bg-card text-foreground hover:bg-foreground/10",
          )}
        >
          All storylines
        </button>
        {reachedLanes.map((lane, li) => {
          const color = laneColor(laneIndex.get(lane.id) ?? 0);
          const active = activeLane === lane.id;
          const isLast = li === reachedLanes.length - 1;
          return (
            <button
              key={lane.id}
              onClick={() => setActiveLane(active ? null : lane.id)}
              className={cn(
                "meta flex items-center gap-2 px-3 py-1.5 ink-border transition-colors",
                !isLast && "border-r-0",
                active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground hover:bg-foreground/10",
              )}
            >
              <span className="h-2 w-2" style={{ backgroundColor: color }} />
              <span className="font-serif text-xs normal-case italic tracking-normal">
                {lane.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===== Canvas: the shape of the plot. Wide screens only; on a phone it
          was a 1600px strip to scroll sideways, and the list below says more. ===== */}
      <div className="hidden border border-foreground bg-card md:block">
        {/* Header strip */}
        <div className="flex items-center justify-between ink-border-b bg-background px-4 py-2">
          <span className="meta text-muted-foreground">Opening</span>
          <span className="font-serif text-xs italic">
            {progress < 100 ? `You're at ${Math.round(progress)}%` : "The whole story"}
          </span>
          <span className="meta text-muted-foreground">Resolution</span>
        </div>

        <div
          className="relative"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--foreground) / 0.05) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          <svg
            viewBox={`0 0 ${VIEW_W} ${totalH}`}
            className="block h-auto w-full"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="spoiler-hatch"
                patternUnits="userSpaceOnUse"
                width="8"
                height="8"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="hsl(var(--foreground))"
                  strokeWidth="1"
                  strokeOpacity="0.18"
                />
              </pattern>
              <filter id="evt-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Gutter divider */}
            <line
              x1={LEFT_GUTTER}
              x2={LEFT_GUTTER}
              y1={0}
              y2={totalH}
              stroke="hsl(var(--foreground))"
              strokeWidth="1"
            />

            {/* Chapter ruler — only across plot area */}
            {Array.from({ length: 21 }).map((_, i) => {
              const p = i * 5;
              const major = i % 5 === 0;
              const x = xFor(p);
              return (
                <g key={p}>
                  <line
                    x1={x}
                    x2={x}
                    y1={TOP_PAD - 16}
                    y2={TOP_PAD - (major ? 26 : 20)}
                    stroke="hsl(var(--foreground))"
                    strokeOpacity={major ? 0.7 : 0.25}
                    strokeWidth="1"
                  />
                  {major && (
                    <text
                      x={x}
                      y={TOP_PAD - 32}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fill="hsl(var(--muted-foreground))"
                      style={{ letterSpacing: "0.2em" }}
                    >
                      {p}%
                    </text>
                  )}
                </g>
              );
            })}

            {/* Quarter grid */}
            {[25, 50, 75].map((p) => (
              <line
                key={p}
                x1={xFor(p)}
                x2={xFor(p)}
                y1={TOP_PAD - 8}
                y2={totalH - BOTTOM_PAD + 8}
                stroke="hsl(var(--foreground))"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            ))}

            {/* Lane bands + horizontal rules */}
            {analysis.lanes.map((lane, i) => {
              const color = laneColor(i);
              const yTop = TOP_PAD + i * LANE_HEIGHT;
              const cy = yTop + LANE_HEIGHT / 2;
              const dimmed = activeLane && activeLane !== lane.id;
              return (
                <g
                  key={`lane-${lane.id}`}
                  style={{ opacity: dimmed ? 0.18 : 1, transition: "opacity 0.3s" }}
                >
                  {/* alternating band fill */}
                  {i % 2 === 1 && (
                    <rect
                      x={LEFT_GUTTER}
                      y={yTop}
                      width={PLOT_W + RIGHT_PAD}
                      height={LANE_HEIGHT}
                      fill="hsl(var(--foreground))"
                      fillOpacity="0.025"
                    />
                  )}
                  {/* lane top divider */}
                  <line
                    x1={0}
                    x2={VIEW_W}
                    y1={yTop}
                    y2={yTop}
                    stroke="hsl(var(--foreground))"
                    strokeOpacity="0.12"
                    strokeWidth="1"
                  />
                  {/* center line — straight, no waves */}
                  <line
                    x1={LEFT_GUTTER}
                    x2={LEFT_GUTTER + PLOT_W}
                    y1={cy}
                    y2={cy}
                    stroke={color}
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    style={{
                      strokeDasharray: PLOT_W,
                      strokeDashoffset: mounted ? 0 : PLOT_W,
                      transition: `stroke-dashoffset 1.1s cubic-bezier(0.4,0,0.2,1) ${i * 0.12}s`,
                    }}
                  />
                  {/* lane label inside the gutter */}
                  <g>
                    <rect
                      x={8}
                      y={cy - 14}
                      width={3}
                      height={28}
                      fill={color}
                    />
                    <text
                      x={20}
                      y={cy - 2}
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      fill="hsl(var(--foreground))"
                      style={{
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        fontWeight: 600,
                      }}
                    >
                      {!laneReached(lane.id) ? "Later" : lane.name.length > 18 ? lane.name.slice(0, 17) + "…" : lane.name}
                    </text>
                    <text
                      x={20}
                      y={cy + 14}
                      fontSize="10"
                      fontFamily="Fraunces, Georgia, serif"
                      fontStyle="italic"
                      fill="hsl(var(--muted-foreground))"
                    >
                      {!laneReached(lane.id)
                        ? "a storyline still to come"
                        : lane.description.length > 24
                          ? lane.description.slice(0, 23) + "…"
                          : lane.description}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* bottom rule of last lane */}
            <line
              x1={0}
              x2={VIEW_W}
              y1={TOP_PAD + analysis.lanes.length * LANE_HEIGHT}
              y2={TOP_PAD + analysis.lanes.length * LANE_HEIGHT}
              stroke="hsl(var(--foreground))"
              strokeOpacity="0.12"
              strokeWidth="1"
            />

            {/* Spoiler veil over plot area */}
            {progress < 100 && (
              <g style={{ pointerEvents: "none" }}>
                <rect
                  x={xFor(progress)}
                  y={TOP_PAD - 10}
                  width={LEFT_GUTTER + PLOT_W - xFor(progress) + RIGHT_PAD}
                  height={analysis.lanes.length * LANE_HEIGHT + 20}
                  fill="hsl(var(--card))"
                  opacity="0.82"
                />
                <rect
                  x={xFor(progress)}
                  y={TOP_PAD - 10}
                  width={LEFT_GUTTER + PLOT_W - xFor(progress) + RIGHT_PAD}
                  height={analysis.lanes.length * LANE_HEIGHT + 20}
                  fill="url(#spoiler-hatch)"
                />
                <line
                  x1={xFor(progress)}
                  x2={xFor(progress)}
                  y1={TOP_PAD - 14}
                  y2={totalH - BOTTOM_PAD + 14}
                  stroke="hsl(var(--primary))"
                  strokeWidth="2"
                />
                <rect
                  x={xFor(progress) - 1}
                  y={TOP_PAD - 14}
                  width={2}
                  height={6}
                  fill="hsl(var(--primary))"
                />
              </g>
            )}

            {/* Events with stacking */}
            {sortedEvents.map((e, i) => {
              const lay = eventLayout.get(e.id);
              if (!lay) return null;
              const idx = laneIndex.get(e.laneId) ?? 0;
              const color = laneColor(idx);
              const cx = lay.x;
              const cy = lay.y;
              const laneCy = laneCenterY(e.laneId);
              const isHover = hovered === e.id;
              const isSel = selectedEventId === e.id;
              const dimmed = activeLane && activeLane !== e.laneId;
              const spoiled = isSpoiler(e.position);
              const filtered =
                selectedCharacterId && !e.characterIds.includes(selectedCharacterId);
              const featuresSelectedChar =
                selectedCharacterId && e.characterIds.includes(selectedCharacterId);
              const r = isSel ? EVENT_R + 3 : isHover || featuresSelectedChar ? EVENT_R + 1.5 : EVENT_R;
              const op = spoiled ? 0 : filtered ? 0.2 : dimmed ? 0.22 : 1;

              return (
                <g
                  key={e.id}
                  style={{
                    opacity: mounted ? op : 0,
                    transition: `opacity 0.4s ${0.3 + i * 0.025}s`,
                    cursor: spoiled ? "not-allowed" : "pointer",
                  }}
                  onMouseEnter={() => !spoiled && setHovered(e.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => {
                    if (!spoiled) {
                      // eslint-disable-next-line no-console
                      console.log({ ui: "timeline_event", event: "tap_shown_info", eventId: e.id });
                    }
                    selectFromCanvas(e);
                  }}
                >
                  {/* tether from stacked event back to lane center line */}
                  {lay.row !== 0 && (
                    <line
                      x1={cx}
                      x2={cx}
                      y1={cy}
                      y2={laneCy}
                      stroke={color}
                      strokeOpacity={isSel || isHover ? 0.6 : 0.3}
                      strokeWidth="1"
                    />
                  )}
                  {(isSel || isHover) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r + 8}
                      fill={color}
                      fillOpacity="0.18"
                      style={{ filter: "url(#evt-glow)" }}
                    />
                  )}
                  {/* hit area — sized to a ~40px touch target (r=20) while keeping the
                      visible dot small; capped relative to stacking/x-gap spacing so
                      adjacent hit circles don't overlap excessively */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={Math.max(20, r + 6)}
                    fill="transparent"
                    pointerEvents="all"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={isSel ? color : "hsl(var(--card))"}
                    stroke={color}
                    strokeWidth={isSel ? 2 : 2}
                    strokeDasharray={e.confidence === "low" ? "2 2" : undefined}
                  />
                  <text
                    x={cx}
                    y={cy}
                    dy="0.35em"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="Space Grotesk, sans-serif"
                    fill={isSel ? "hsl(var(--card))" : "hsl(var(--foreground))"}
                    style={{ pointerEvents: "none" }}
                  >
                    {i + 1}
                  </text>
                  {/* hover-only mini label */}
                  {isHover && !isSel && (
                    <g>
                      <rect
                        x={cx - 110}
                        y={cy - r - 30}
                        width={220}
                        height={22}
                        fill="hsl(var(--popover))"
                        stroke="hsl(var(--foreground))"
                        strokeWidth="1"
                      />
                      <text
                        x={cx}
                        y={cy - r - 15}
                        textAnchor="middle"
                        fontSize="12"
                        fontFamily="Space Grotesk, sans-serif"
                        fill="hsl(var(--popover-foreground))"
                      >
                        {e.title.length > 34 ? e.title.slice(0, 33) + "…" : e.title}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Density sparkline footer */}
        <div className="ink-border-t bg-background px-4 py-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[13px] text-muted-foreground">Where the story crowds</span>
          </div>
          <svg viewBox={`0 0 ${VIEW_W} 28`} className="block w-full" style={{ height: 28 }}>
            {density.map((v, i) => {
              const w = VIEW_W / density.length;
              const x = i * w;
              const h = 4 + v * 22;
              const p = (i + 0.5) * 5;
              const past = p <= progress;
              return (
                <rect
                  key={i}
                  x={x + 1}
                  y={28 - h}
                  width={w - 2}
                  height={h}
                  fill={past ? "hsl(var(--primary))" : "hsl(var(--foreground))"}
                  fillOpacity={past ? 0.85 : 0.18}
                />
              );
            })}
            {progress < 100 && (
              <line
                x1={(progress / 100) * VIEW_W}
                x2={(progress / 100) * VIEW_W}
                y1={0}
                y2={28}
                stroke="hsl(var(--primary))"
                strokeWidth="1.5"
              />
            )}
          </svg>
          <div className="mt-1 flex justify-between">
            <span className="meta text-muted-foreground">Opening</span>
            <span className="meta text-muted-foreground">Rising</span>
            <span className="meta text-muted-foreground">Climax</span>
            <span className="meta text-muted-foreground">Resolution</span>
          </div>
        </div>
      </div>

      {/* ===== The events, named. Always visible: the dots used to be the whole
          timeline, and said nothing until you clicked one. ===== */}
      <ol
        ref={listRef}
        aria-label="Events in order"
        className="grid border-t border-foreground/25 md:grid-cols-2 md:gap-x-10"
      >
        {sortedEvents.map((e, i) => {
          if (!visibleEventIds.has(e.id)) return null;
          if (activeLane && activeLane !== e.laneId && laneReached(activeLane)) return null;
          const laneIdx = laneIndex.get(e.laneId) ?? 0;
          const lane = analysis.lanes[laneIdx];
          const isSel = selectedEventId === e.id;
          const people = e.characterIds.map((id) => charById.get(id)).filter((c): c is Character => !!c);
          return (
            <li key={e.id} data-event={e.id} className="scroll-my-24 border-b border-foreground/25">
              <button
                type="button"
                onClick={() => handleSelect(e)}
                onMouseEnter={() => setHovered(e.id)}
                onMouseLeave={() => setHovered(null)}
                aria-expanded={isSel}
                className={cn(
                  "flex w-full gap-3.5 px-2 py-3.5 text-left transition-colors hover:bg-foreground/[0.04]",
                  isSel && "bg-foreground/[0.06]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full border-2 text-[13px] font-semibold tabular-nums"
                  style={{ borderColor: laneColor(laneIdx) }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold leading-snug">{e.title}</span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground">
                    {[
                      `${Math.round(e.position)}%`,
                      chapterText(e.chapterRef),
                      analysis.lanes.length > 1 ? lane?.name : null,
                      e.confidence === "low" ? "not certain" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  {e.description && (
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-foreground/80">{e.description}</span>
                  )}
                </span>
              </button>
              {isSel && people.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 bg-foreground/[0.06] pb-4 pl-[3.375rem] pr-2">
                  {people.map((c) => {
                    const on = selectedCharacterId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSelectCharacter(on ? null : c.id)}
                        aria-pressed={on}
                        className={cn(
                          "border border-foreground/40 px-2.5 py-1.5 text-sm transition-colors",
                          on ? "bg-foreground text-background" : "bg-card hover:bg-foreground/10",
                        )}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {aheadCount > 0 && (
        <p className="text-[15px] text-muted-foreground">
          {aheadCount} more {aheadCount === 1 ? "event" : "events"} after this point. Move the marker as you read to see{" "}
          {aheadCount === 1 ? "it" : "them"}.
        </p>
      )}
    </div>
  );
};
