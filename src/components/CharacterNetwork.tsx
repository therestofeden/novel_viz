import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Character,
  FictionAnalysis,
  Relationship,
  REL_DEFAULT_STRENGTH,
  ROLE_WEIGHT,
} from "@/lib/novel-types";
import { usePageNotes } from "@/components/notes/context";
import { useIsMobile } from "@/hooks/use-mobile";
import { LABEL_OFFSET, frame, initials, nameLines, separate, spread, type LabelMetrics } from "@/lib/network-layout";
import { inReadingOrder } from "@/lib/note-places";
import { type MaskedRelationship, isAhead, maskRelationships, mayGiveAway, sceneLinks } from "@/lib/spoilers";
import { cn } from "@/lib/utils";
import { ZoomIn, ZoomOut, Maximize2, Play, Pause, X } from "lucide-react";

interface Props {
  analysis: FictionAnalysis;
  /** Spoiler frontier 0–100. Characters introduced later are hidden. */
  progress?: number;
  /** Drive the global progress slider from inside the network's mini-scrubber. */
  onProgressChange?: (next: number) => void;
  /** Externally-controlled selection */
  selectedCharacterId?: string | null;
  onSelectCharacter?: (id: string | null) => void;
  /** Highlight characters featured in the currently-selected event. */
  highlightedCharacterIds?: string[];
  /** When an event is picked from inside the network panel, bubble up. */
  onSelectEventId?: (eventId: string) => void;
  /** Deprecated: no longer used. */
  cacheKey?: string | null;
}

/* -----------------------------------------------------------------------------
 * Edge tone system — three semantic buckets mapped onto the editorial palette.
 *  positive  → cobalt primary, solid       (family, friend, romantic, mentor)
 *  negative  → signal red, dashed          (rival, antagonistic)
 *  neutral   → ink at low opacity, dashed  (professional, acquaintance)
 * --------------------------------------------------------------------------- */
type RelTone = "positive" | "negative" | "neutral";
const REL_STYLE: Record<
  string,
  { tone: RelTone; dash?: string; label: string }
> = {
  family:       { tone: "positive", label: "Family" },
  romantic:     { tone: "positive", label: "Romance" },
  friend:       { tone: "positive", label: "Friends" },
  mentor:       { tone: "positive", label: "Mentor" },
  professional: { tone: "neutral",  dash: "2 4", label: "Work" },
  acquaintance: { tone: "neutral",  dash: "2 6", label: "Acquaintances" },
  rival:        { tone: "negative", dash: "6 4", label: "Rivals" },
  antagonistic: { tone: "negative", dash: "6 4", label: "Enemies" },
};
/** The reader hasn't got far enough to be told what this one is. */
const MASKED_STYLE = { tone: "neutral" as RelTone, dash: "2 4", label: "Connected" };
const relStyle = (r: MaskedRelationship) =>
  r.masked && !r.kindShown ? MASKED_STYLE : REL_STYLE[r.type] || REL_STYLE.acquaintance;
const toneColor = (tone: RelTone) =>
  tone === "positive"
    ? "hsl(var(--primary))"
    : tone === "negative"
      ? "hsl(var(--destructive))"
      : "hsl(var(--foreground) / 0.45)";

interface Node {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  laneIdx: number;
  char: Character;
  /** the name, broken into lines for under the circle */
  lines: string[];
}

/* Two canvases. The phone one is narrower and taller with larger type: the
   900-wide drawing squeezed onto a phone put names at about 5px. */
const CANVAS = {
  wide: { W: 900, H: 600, label: { fontSize: 12.5, lineHeight: 14.5, charWidth: 0.57 } as LabelMetrics },
  phone: { W: 540, H: 760, label: { fontSize: 17, lineHeight: 19, charWidth: 0.57 } as LabelMetrics },
};

/** Tiny deterministic seeded RNG so layout is stable across rerenders. */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CharacterNetwork = ({
  analysis,
  progress = 100,
  onProgressChange,
  selectedCharacterId,
  onSelectCharacter,
  highlightedCharacterIds,
  onSelectEventId,
}: Props) => {
  const [hovered, setHovered] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragNode, setDragNode] = useState<string | null>(null);
  const [panning, setPanning] = useState<{ x: number; y: number } | null>(null);
  const [selectedRelIdx, setSelectedRelIdx] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const contentRef = useRef<SVGGElement>(null);
  const isMobile = useIsMobile();
  const { W, H, label } = isMobile ? CANVAS.phone : CANVAS.wide;

  // Relationships the reader hasn't reached keep their line and lose their story.
  const rels = useMemo(
    () => maskRelationships(analysis.relationships, analysis.events ?? [], progress),
    [analysis.relationships, analysis.events, progress],
  );
  // Dotted "share a scene" lines for characters the map left unattached.
  const scenes = useMemo(
    () => sceneLinks(analysis.characters, analysis.relationships, analysis.events ?? []),
    [analysis.characters, analysis.relationships, analysis.events],
  );

  // Auto-play scrubber: ticks progress 0→100 over ~12s
  useEffect(() => {
    if (!playing || !onProgressChange) return;
    if (progress >= 100) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => {
      onProgressChange(Math.min(100, progress + 2));
    }, 240);
    return () => window.clearTimeout(t);
  }, [playing, progress, onProgressChange]);

  const laneIndex = useMemo(() => {
    const m = new Map<string, number>();
    analysis.lanes.forEach((l, i) => m.set(l.id, i));
    return m;
  }, [analysis.lanes]);

  /* ---------------------------------------------------------------------------
   * Force-directed layout — radial-by-lane, attracted along edges,
   * with a "central protagonist" pin so important nodes anchor the composition.
   * ------------------------------------------------------------------------- */
  const initialNodes = useMemo<Node[]>(() => {
    const seed = analysis.title.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const rand = mulberry32(seed || 1);
    const lanesCount = Math.max(1, analysis.lanes.length);
    const nodes: Node[] = analysis.characters.map((c) => {
      const idx = c.laneId ? laneIndex.get(c.laneId) ?? 0 : 0;
      const angle =
        lanesCount === 1
          ? rand() * Math.PI * 2
          : (idx / lanesCount) * Math.PI * 2 - Math.PI / 2;
      const ringR = Math.min(W, H) * 0.28;
      const jitter = (rand() - 0.5) * 80;
      // Protagonists sit larger; supporting/minor get progressively smaller.
      const weight = ROLE_WEIGHT[c.role] ?? 2;
      return {
        id: c.id,
        x: W / 2 + Math.cos(angle) * (ringR + jitter),
        y: H / 2 + Math.sin(angle) * (ringR + jitter),
        vx: 0,
        vy: 0,
        r: 14 + weight * 5,
        laneIdx: idx,
        char: c,
        lines: nameLines(c.name),
      };
    });

    if (nodes.length === 0) return nodes;

    // Pin the highest-weight character at the centre.
    const protagonistIdx = nodes.reduce(
      (best, n, i) =>
        (ROLE_WEIGHT[n.char.role] ?? 0) >
        (ROLE_WEIGHT[nodes[best].char.role] ?? 0)
          ? i
          : best,
      0,
    );
    nodes[protagonistIdx].x = W / 2;
    nodes[protagonistIdx].y = H / 2;

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edges = [
      ...analysis.relationships.map((r) => ({
        fromId: r.fromId,
        toId: r.toId,
        strength: r.strength ?? REL_DEFAULT_STRENGTH[r.type] ?? 2,
      })),
      ...scenes.map((l) => ({ fromId: l.fromId, toId: l.toId, strength: 1.5 })),
    ]
      .map((r) => {
        const a = nodeMap.get(r.fromId);
        const b = nodeMap.get(r.toId);
        if (!a || !b) return null;
        return { a, b, strength: r.strength };
      })
      .filter((x): x is { a: Node; b: Node; strength: number } => !!x);

    const ITER = 360;
    const cx = W / 2;
    const cy = H / 2;
    for (let it = 0; it < ITER; it++) {
      const alpha = 1 - it / ITER;
      // Repulsion (Coulomb-ish, O(n^2))
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist2 = dx * dx + dy * dy + 0.01;
          const dist = Math.sqrt(dist2);
          const minSep = a.r + b.r + 22;
          const force =
            6800 / dist2 + (dist < minSep ? (minSep - dist) * 0.6 : 0);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }
      // Attraction along edges
      for (const e of edges) {
        const dx = e.b.x - e.a.x;
        const dy = e.b.y - e.a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
        const desired = 130 - e.strength * 8;
        const k = 0.025 * e.strength;
        const force = (dist - desired) * k;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        e.a.vx += fx;
        e.a.vy += fy;
        e.b.vx -= fx;
        e.b.vy -= fy;
      }
      // Mild centre gravity
      for (const n of nodes) {
        n.vx += (cx - n.x) * 0.0035;
        n.vy += (cy - n.y) * 0.0035;
      }
      // Pin protagonist
      nodes[protagonistIdx].vx = 0;
      nodes[protagonistIdx].vy = 0;
      const damp = 0.72 + 0.2 * (1 - alpha);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (i === protagonistIdx) continue;
        n.vx *= damp;
        n.vy *= damp;
        n.x += n.vx * (0.6 + 0.4 * alpha);
        n.y += n.vy * (0.6 + 0.4 * alpha);
        n.x = Math.max(56, Math.min(W - 56, n.x));
        n.y = Math.max(56, Math.min(H - 56, n.y));
      }
    }
    // The forces only know circles; make room for the names too.
    return spread(separate(nodes, label, W, H), label, W, H);
  }, [analysis, laneIndex, scenes, W, H, label]);

  const [nodes, setNodes] = useState(initialNodes);
  useEffect(() => setNodes(initialNodes), [initialNodes]);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const screenToSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    // The drawing's own matrix, so dragging stays under the finger when zoomed.
    const ctm = contentRef.current?.getScreenCTM() ?? svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const onPointerDown = (e: React.PointerEvent, nodeId?: string) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    if (nodeId) {
      // eslint-disable-next-line no-console
      console.log({ ui: "character_network", event: "node_drag_started", pointerType: e.pointerType, nodeId });
      setDragNode(nodeId);
    } else {
      // eslint-disable-next-line no-console
      console.log({ ui: "character_network", event: "canvas_pan_started", pointerType: e.pointerType });
      setPanning({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragNode) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      setNodes((prev) =>
        prev.map((n) => (n.id === dragNode ? { ...n, x, y } : n)),
      );
    } else if (panning) {
      setPan({ x: e.clientX - panning.x, y: e.clientY - panning.y });
    }
  };
  const onPointerUp = () => {
    setDragNode(null);
    setPanning(null);
  };

  const isHidden = (c: Character) =>
    typeof c.introducedAt === "number" && isAhead(c.introducedAt, progress);

  // Frame whoever is on the map right now. Uses the settled layout, not the
  // dragged one, so the view doesn't chase a character being moved.
  const view = useMemo(
    () => frame(initialNodes.filter((n) => !(typeof n.char.introducedAt === "number" && isAhead(n.char.introducedAt, progress))), label, W, H),
    [initialNodes, progress, label, W, H],
  );

  const focused = selectedCharacterId || hovered;
  const highlightSet = useMemo(
    () => new Set(highlightedCharacterIds ?? []),
    [highlightedCharacterIds],
  );

  // Moving the marker back past someone's first scene closes their panel too.
  const met = (c: Character) => !isHidden(c);
  const focusedChar =
    (selectedCharacterId &&
      analysis.characters.find((c) => c.id === selectedCharacterId && met(c))) ||
    (hovered && analysis.characters.find((c) => c.id === hovered && met(c))) ||
    null;

  const charById = useMemo(() => {
    const m = new Map<string, Character>();
    analysis.characters.forEach((c) => m.set(c.id, c));
    return m;
  }, [analysis.characters]);

  const focusedRelationships = useMemo<
    { rel: MaskedRelationship; other: Character; strength: number }[]
  >(() => {
    if (!focusedChar) return [];
    const out: { rel: MaskedRelationship; other: Character; strength: number }[] = [];
    for (const r of rels) {
      let otherId: string | null = null;
      if (r.fromId === focusedChar.id) otherId = r.toId;
      else if (r.toId === focusedChar.id) otherId = r.fromId;
      if (!otherId) continue;
      const other = charById.get(otherId);
      // Someone the reader hasn't met yet used to be named here.
      if (!other || (typeof other.introducedAt === "number" && isAhead(other.introducedAt, progress))) continue;
      out.push({
        rel: r,
        other,
        strength: r.strength ?? REL_DEFAULT_STRENGTH[r.type] ?? 2,
      });
    }
    return out.sort((a, b) => b.strength - a.strength);
  }, [focusedChar, rels, charById, progress]);

  const focusedEvents = useMemo(() => {
    if (!focusedChar) return [];
    return analysis.events
      .filter(
        (e) =>
          e.characterIds.includes(focusedChar.id) &&
          e.position <= progress + 0.1,
      )
      .sort((a, b) => a.position - b.position);
  }, [focusedChar, analysis.events, progress]);

  const selectedRelRaw =
    selectedRelIdx !== null ? rels[selectedRelIdx] ?? null : null;
  const relA = selectedRelRaw ? charById.get(selectedRelRaw.fromId) ?? null : null;
  const relB = selectedRelRaw ? charById.get(selectedRelRaw.toId) ?? null : null;
  const selectedRel = selectedRelRaw && relA && relB && met(relA) && met(relB) ? selectedRelRaw : null;
  const selectedRelChars = selectedRel ? { a: relA, b: relB } : null;
  const selectedRelEvents = useMemo(() => {
    if (!selectedRel) return [];
    return analysis.events
      .filter(
        (e) =>
          e.characterIds.includes(selectedRel.fromId) &&
          e.characterIds.includes(selectedRel.toId) &&
          e.position <= progress + 0.1,
      )
      .sort((a, b) => a.position - b.position);
  }, [selectedRel, analysis.events, progress]);

  // Most-connected character(s) get the coloured ring.
  const centrality = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of analysis.relationships) {
      m.set(r.fromId, (m.get(r.fromId) ?? 0) + 1);
      m.set(r.toId, (m.get(r.toId) ?? 0) + 1);
    }
    const max = Math.max(1, ...m.values());
    return { byId: m, max };
  }, [analysis.relationships]);

  const visibleCount = analysis.characters.filter((c) => !isHidden(c)).length;
  const hiddenCount = analysis.characters.length - visibleCount;
  const visibleScenes = scenes.filter((l) => {
    const a = charById.get(l.fromId);
    const b = charById.get(l.toId);
    return a && b && !isHidden(a) && !isHidden(b) && !isAhead(l.firstAt, progress);
  });
  const visibleRelCount = rels.filter((r) => {
    const a = charById.get(r.fromId);
    const b = charById.get(r.toId);
    return a && b && !isHidden(a) && !isHidden(b);
  }).length;

  // The strongest open conflict the reader already knows about, shown beside
  // the map. It used to float over the canvas (and over characters), and told
  // the end of the story at any point on the slider.
  const activeConflict = useMemo(() => {
    const adv = rels
      .map((r) => {
        const a = charById.get(r.fromId);
        const b = charById.get(r.toId);
        if (!a || !b || isHidden(a) || isHidden(b)) return null;
        if (relStyle(r).tone !== "negative") return null;
        return {
          r,
          a,
          b,
          strength: r.strength ?? REL_DEFAULT_STRENGTH[r.type] ?? 2,
        };
      })
      .filter(Boolean) as { r: MaskedRelationship; a: Character; b: Character; strength: number }[];
    if (adv.length === 0) return null;
    adv.sort((x, y) => y.strength - x.strength);
    return adv[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rels, charById, progress]);

  return (
    <div className="ink-border bg-card">
      {/* ============== HEADER ============== */}
      <div className="flex items-center justify-between gap-3 border-b border-foreground px-4 py-3 md:px-5">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-xl leading-tight md:text-2xl">Who is who</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {visibleCount} {visibleCount === 1 ? "character" : "characters"}
            {visibleRelCount > 0 && `, ${visibleRelCount} ${visibleRelCount === 1 ? "relationship" : "relationships"}`}
            {hiddenCount > 0 && `. ${hiddenCount} more to meet later`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ChromeBtn ariaLabel="Zoom out" onClick={() => setZoom((z) => Math.max(0.4, z - 0.2))}>
            <ZoomOut className="h-3.5 w-3.5" />
          </ChromeBtn>
          <ChromeBtn ariaLabel="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}>
            <ZoomIn className="h-3.5 w-3.5" />
          </ChromeBtn>
          <ChromeBtn
            ariaLabel="Reset view"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              setNodes(initialNodes);
            }}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </ChromeBtn>
        </div>
      </div>

      {/* ============== MAIN — canvas + sidebar ============== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* ---- Canvas ---- */}
        <div
          className="relative overflow-hidden border-foreground lg:border-r"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--foreground) / 0.16) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            backgroundPosition: "center",
          }}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full select-none"
            style={{
              // Floor at 360px so portrait phones (≈700-800px viewport minus header/nav
              // chrome above this panel) never collapse the network into an unusably
              // cramped strip; still caps at 620px so it doesn't dominate short desktop
              // windows either.
              height: isMobile ? "auto" : "max(360px, min(64vh, 620px))",
              // On a phone at normal zoom a vertical swipe scrolls the page; the
              // canvas used to swallow it, trapping readers inside the map.
              touchAction: isMobile && zoom <= 1 ? "pan-y" : "none",
              cursor: panning ? "grabbing" : "grab",
            }}
            onPointerDown={(e) => onPointerDown(e)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={(e) => {
              if (e.target === svgRef.current) {
                onSelectCharacter?.(null);
                setSelectedRelIdx(null);
              }
            }}
          >
            <defs>
              <marker
                id="arrow-red"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <path d="M0,0 L0,6 L9,3 z" fill="hsl(var(--destructive))" />
              </marker>
            </defs>
            <g
              transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}
              style={{ transformOrigin: "center" }}
            >
            <g
              ref={contentRef}
              style={{
                transform: `translate(${view.dx}px, ${view.dy}px) scale(${view.scale})`,
                transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* edges */}
              {visibleScenes.map((l) => {
                const a = nodeById.get(l.fromId);
                const b = nodeById.get(l.toId);
                if (!a || !b) return null;
                const on = focused && (focused === l.fromId || focused === l.toId);
                const faded = (focused || selectedRelIdx !== null) && !on;
                return (
                  <line
                    key={`scene-${l.fromId}-${l.toId}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="hsl(var(--foreground))"
                    strokeWidth={on ? 1.8 : 1.1}
                    strokeDasharray="1.5 5"
                    strokeLinecap="round"
                    opacity={faded ? 0.1 : on ? 0.9 : 0.5}
                    style={{ pointerEvents: "none" }}
                  />
                );
              })}
              {rels.map((r, i) => {
                const a = nodeById.get(r.fromId);
                const b = nodeById.get(r.toId);
                if (!a || !b) return null;
                if (isHidden(a.char) || isHidden(b.char)) return null;
                const style = relStyle(r);
                const strength = r.masked && !r.kindShown ? 1 : r.strength ?? REL_DEFAULT_STRENGTH[r.type] ?? 2;
                const isRelSelected = selectedRelIdx === i;
                const isFocusEdge =
                  isRelSelected ||
                  (focused && (focused === r.fromId || focused === r.toId));
                const isFaded =
                  (focused || selectedRelIdx !== null) && !isFocusEdge;
                const stroke = r.masked && !r.kindShown ? "hsl(var(--foreground) / 0.75)" : toneColor(style.tone);
                return (
                  <g key={i} opacity={isFaded ? 0.08 : isFocusEdge ? 1 : 0.8}>
                    {/* Wide invisible hit target for easier clicking */}
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="transparent"
                      strokeWidth={14}
                      style={{ cursor: "pointer", pointerEvents: "stroke" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRelIdx(isRelSelected ? null : i);
                        onSelectCharacter?.(null);
                      }}
                    />
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={stroke}
                      strokeWidth={
                        isFocusEdge ? Math.max(2.4, strength * 0.85) : r.masked && !r.kindShown ? 1.5 : 1 + strength * 0.4
                      }
                      strokeDasharray={style.dash}
                      strokeLinecap="butt"
                      markerEnd={
                        style.tone === "negative" && isFocusEdge ? "url(#arrow-red)" : undefined
                      }
                      style={{ pointerEvents: "none" }}
                    />
                    {/* only where the line is long enough to carry it: on short ones it
                        landed on a name, and the panel says it anyway */}
                    {isFocusEdge && (!r.masked || r.kindShown) && Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r > label.fontSize * 10 && (
                      <text
                        x={(a.x + b.x) / 2}
                        y={(a.y + b.y) / 2 - 6}
                        textAnchor="middle"
                        fontSize={label.fontSize - 1}
                        fontFamily="'Space Grotesk', system-ui, sans-serif"
                        fontWeight={600}
                        fill="hsl(var(--foreground))"
                        stroke="hsl(var(--card))"
                        strokeWidth={4}
                        strokeLinejoin="round"
                        style={{ pointerEvents: "none", paintOrder: "stroke" }}
                      >
                        {style.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* nodes — bloom-in as their introducedAt threshold crosses */}
              <AnimatePresence>
                {nodes.map((n, idx) => {
                  const c = n.char;
                  const hidden = isHidden(c);
                  if (hidden) return null;

                  const isFocused = focused === c.id;
                  const isHighlighted = highlightSet.has(c.id);
                  const isConnected =
                    focused &&
                    [...rels, ...visibleScenes].some(
                      (r) =>
                        (r.fromId === focused && r.toId === c.id) ||
                        (r.toId === focused && r.fromId === c.id),
                    );
                  const isFaded = focused && !isFocused && !isConnected;
                  const op = isFaded ? 0.22 : 1;

                  // Protagonist = highest centrality node, gets the cobalt ring.
                  const isProtagonist =
                    (centrality.byId.get(c.id) ?? 0) === centrality.max;

                  // Selected/focused → cobalt fill, ink text inverts to bone.
                  const fillSelected = isFocused || isHighlighted;
                  const fill = fillSelected
                    ? "hsl(var(--primary))"
                    : "hsl(var(--card))";
                  const stroke = isProtagonist
                    ? "hsl(var(--primary))"
                    : "hsl(var(--foreground))";
                  const strokeW = isProtagonist || isFocused ? 2.4 : 1.4;
                  const textColor = fillSelected
                    ? "hsl(var(--primary-foreground))"
                    : "hsl(var(--foreground))";

                  return (
                    <motion.g
                      key={c.id}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: op, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.4 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.04 * (idx % 8),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        transformOrigin: `${n.x}px ${n.y}px`,
                        cursor: "pointer",
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        onPointerDown(e as unknown as React.PointerEvent, c.id);
                      }}
                      onMouseEnter={() => setHovered(c.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRelIdx(null);
                        onSelectCharacter?.(
                          selectedCharacterId === c.id ? null : c.id,
                        );
                      }}
                    >
                      {/* focus halo */}
                      {(isFocused || isHighlighted) && (
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={n.r + 10}
                          fill="none"
                          stroke="hsl(var(--primary))"
                          strokeWidth={1}
                          opacity={0.45}
                        />
                      )}
                      {/* Invisible enlarged hit target — the visible node body (r as low as
                          ~20 SVG units, i.e. well under a 40px screen target once scaled into
                          the mobile canvas) is too small to reliably grab on touch and easily
                          mistaken for a background pan-start. Capped relative to minSep (r_a +
                          r_b + 22 in the force layout) so neighboring hit targets don't swallow
                          each other on dense graphs. */}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={Math.min(n.r + 20, 34)}
                        fill="transparent"
                        pointerEvents="all"
                      />
                      {/* subtle static ring — a touch-visible cue that this is a grabbable
                          node (distinct from the empty background, which pans) since :hover
                          affordances don't fire on touch */}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.r + 4}
                        fill="none"
                        stroke="hsl(var(--foreground) / 0.25)"
                        strokeWidth={1}
                        strokeDasharray="2 3"
                        pointerEvents="none"
                      />
                      {/* main body */}
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.r}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={strokeW}
                        pointerEvents="none"
                      />
                      {/* initials inside, the full name underneath: the first word cut to
                          seven letters read "MR.", "MRS.", "ELIZABE" */}
                      <text
                        x={n.x}
                        y={n.y}
                        dy="0.36em"
                        textAnchor="middle"
                        fontFamily="'Fraunces', Georgia, serif"
                        fontSize={n.r * 0.78}
                        fill={textColor}
                        style={{ pointerEvents: "none" }}
                        aria-hidden="true"
                      >
                        {initials(c.name)}
                      </text>
                      <text
                        x={n.x}
                        textAnchor="middle"
                        fontFamily="'Space Grotesk', system-ui, sans-serif"
                        fontSize={label.fontSize}
                        fontWeight={isFocused ? 700 : 500}
                        fill="hsl(var(--foreground))"
                        stroke="hsl(var(--card))"
                        strokeWidth={4}
                        strokeLinejoin="round"
                        style={{ pointerEvents: "none", paintOrder: "stroke" }}
                      >
                        {n.lines.map((line, li) => (
                          <tspan key={li} x={n.x} y={n.y + n.r + LABEL_OFFSET + label.fontSize * 0.85 + li * label.lineHeight}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    </motion.g>
                  );
                })}
              </AnimatePresence>
            </g>
            </g>
          </svg>

        </div>

        {/* ---- Sidebar ---- */}
        <aside className="flex flex-col border-t border-foreground bg-background lg:border-t-0">
          <AnimatePresence mode="wait">
            {selectedRel && selectedRelChars?.a && selectedRelChars?.b ? (
              <motion.div
                key={`rel-${selectedRelIdx}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-1 flex-col"
              >
                <RelPanel
                  rel={selectedRel}
                  a={selectedRelChars.a}
                  b={selectedRelChars.b}
                  events={selectedRelEvents}
                  onSelectCharacter={(id) => {
                    setSelectedRelIdx(null);
                    onSelectCharacter?.(id);
                  }}
                  onSelectEventId={onSelectEventId}
                  onClose={() => setSelectedRelIdx(null)}
                />
              </motion.div>
            ) : focusedChar ? (
              <motion.div
                key={`char-${focusedChar.id}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-1 flex-col"
              >
                <CharPanel
                  char={focusedChar}
                  holdNote={progress < 100 && mayGiveAway(focusedChar.description)}
                  relationships={focusedRelationships}
                  events={focusedEvents}
                  onSelectCharacter={(id) => onSelectCharacter?.(id)}
                  onSelectRelationship={(rel) => {
                    onSelectCharacter?.(null);
                    setSelectedRelIdx(rels.indexOf(rel));
                  }}
                  onSelectEventId={onSelectEventId}
                  onClear={
                    selectedCharacterId
                      ? () => onSelectCharacter?.(null)
                      : undefined
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="legend"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-1 flex-col"
              >
                <Legend
                  conflict={activeConflict}
                  hasScenes={visibleScenes.length > 0}
                  hasMasked={rels.some((r) => r.masked && !r.kindShown)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {/* ============== TIMELINE FOOTER ============== */}
      {onProgressChange && (
        <div className="grid grid-cols-1 items-center gap-4 border-t border-foreground bg-foreground px-4 py-4 text-background md:grid-cols-[auto_1fr_auto] md:px-6 md:py-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (progress >= 100 && !playing) onProgressChange(0);
                setPlaying((p) => !p);
              }}
              aria-label={playing ? "Pause story" : "Play story"}
              className="inline-flex h-10 w-10 items-center justify-center border border-background/40 transition-colors hover:bg-background/10"
            >
              {playing ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>
            <div className="flex flex-col">
              <span className="text-[13px] text-background/70">Watch the cast arrive</span>
              <span className="text-sm font-semibold">{chapterLabel(progress)}</span>
            </div>
          </div>

          <div className="relative h-8 group">
            {/* tick marks at 25/50/75 */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between">
              {[0, 25, 50, 75, 100].map((t) => (
                <div
                  key={t}
                  className={cn(
                    "w-px",
                    t % 50 === 0 ? "h-3 bg-background/35" : "h-2 bg-background/20",
                  )}
                />
              ))}
            </div>
            {/* track */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-background/25" />
            {/* progress fill */}
            <div
              className="absolute top-1/2 -translate-y-1/2 h-[3px] bg-primary"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
            {/* native input — invisible but hit-testable */}
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={progress}
              onChange={(e) => {
                setPlaying(false);
                onProgressChange(Number(e.target.value));
              }}
              aria-label="Story progress"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            {/* handle */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3 w-3 bg-primary ring-4 ring-foreground transition-transform group-hover:scale-125"
              style={{ left: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <span
              className="font-serif text-2xl tabular-nums"
            >
              {Math.round(progress)}
              <span className="text-sm text-background/50">%</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* =============================================================================
 * Sub-components
 * ========================================================================== */

function ChromeBtn({
  children,
  onClick,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className="inline-flex h-8 w-8 items-center justify-center border border-foreground bg-card text-foreground transition-colors hover:bg-foreground/10"
    >
      {children}
    </button>
  );
}

function chapterLabel(progress: number): string {
  // We don't know real chapter breaks; surface a friendly label.
  if (progress <= 0) return "The opening";
  if (progress >= 100) return "The end";
  const part = Math.ceil(progress / 25);
  const labels = ["First quarter", "Second quarter", "Third quarter", "Last quarter"];
  return labels[Math.min(3, part - 1)];
}

const ROLE_WORDS: Record<string, string> = {
  protagonist: "Main character",
  deuteragonist: "Second lead",
  antagonist: "Antagonist",
  supporting: "Supporting character",
  minor: "Minor character",
  narrator: "Narrator",
};

const PanelHeading = ({ children }: { children: React.ReactNode }) => (
  <h5 className="border-b border-foreground/25 pb-1.5 text-sm font-semibold">{children}</h5>
);

function EventLinks({
  events,
  onSelectEventId,
}: {
  events: { id: string; position: number; title: string }[];
  onSelectEventId: (id: string) => void;
}) {
  return (
    <ul className="mt-2">
      {events.map((ev) => (
        <li key={ev.id}>
          <button
            onClick={() => onSelectEventId(ev.id)}
            className="flex w-full items-baseline gap-2.5 py-1.5 text-left hover:underline"
          >
            <span className="w-9 flex-none text-[13px] tabular-nums text-muted-foreground">{Math.round(ev.position)}%</span>
            <span className="text-[15px] leading-snug">{ev.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The reader's own words about someone come before the app's. */
function NotesAbout({ name }: { name: string }) {
  const page = usePageNotes();
  const mine = page ? inReadingOrder(page.notes.filter((n) => n.about === name)) : [];
  if (!page || mine.length === 0) return null;
  return (
    <ul className="mt-3 space-y-2">
      {mine.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            onClick={() => page.edit(n)}
            disabled={page.locked}
            className="flex w-full flex-col gap-1 bg-foreground/[0.07] p-3 text-left enabled:hover:bg-foreground/[0.12]"
          >
            <span className="text-[13px] font-semibold">
              You{n.place === null ? "" : n.place >= 100 ? ", at the end" : `, at ${n.place}%`}
            </span>
            <span className="whitespace-pre-wrap break-words font-serif text-lg leading-snug">{n.text}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Not where the notes panel is already open beside the map: it writes about whoever is picked. */
function WriteAbout({ name }: { name: string }) {
  const page = usePageNotes();
  if (!page || page.composerInView) return null;
  return (
    <button
      type="button"
      onClick={() => page.write(name)}
      className="mt-4 min-h-[44px] w-full border border-foreground px-3 py-2 text-[15px] font-medium hover:bg-foreground/10"
    >
      Add a note about {name}
    </button>
  );
}

function CharPanel({
  char,
  holdNote,
  relationships,
  events,
  onSelectCharacter,
  onSelectRelationship,
  onSelectEventId,
  onClear,
}: {
  char: Character;
  /** the note names a fate and the reader isn't there yet */
  holdNote: boolean;
  relationships: { rel: MaskedRelationship; other: Character; strength: number }[];
  events: { id: string; position: number; title: string }[];
  onSelectCharacter: (id: string) => void;
  onSelectRelationship: (rel: MaskedRelationship) => void;
  onSelectEventId?: (id: string) => void;
  onClear?: () => void;
}) {
  return (
    <>
      <div className="border-b border-foreground/25 p-5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-serif text-2xl leading-tight">{char.name}</h4>
          {onClear && (
            <button
              onClick={onClear}
              aria-label="Clear selection"
              className="-mr-2 -mt-2 flex h-11 w-11 flex-none items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="mt-1 text-sm text-muted-foreground">{ROLE_WORDS[char.role] ?? char.role}</div>
        <NotesAbout name={char.name} />
        {char.description && (
          <p className={cn("mt-3 text-[15px] leading-relaxed", holdNote && "text-muted-foreground")}>
            {holdNote ? "This note gives something away. It opens once you've finished the book." : char.description}
          </p>
        )}
        <WriteAbout name={char.name} />
      </div>

      <div className="space-y-6 overflow-y-auto p-5">
        {relationships.length > 0 && (
          <section>
            <PanelHeading>Connected to</PanelHeading>
            <ul className="mt-2">
              {relationships.slice(0, 8).map(({ rel, other }, i) => {
                const style = relStyle(rel);
                return (
                  <li key={`${other.id}-${i}`} className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className="h-2 w-2 shrink-0"
                      style={{ backgroundColor: toneColor(style.tone) }}
                    />
                    <button
                      onClick={() => onSelectCharacter(other.id)}
                      className="min-w-0 py-1.5 text-left text-[15px] font-medium hover:underline"
                    >
                      {other.name}
                    </button>
                    <button
                      onClick={() => onSelectRelationship(rel)}
                      className="ml-auto max-w-[55%] py-1.5 text-right text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      aria-label={`${style.label}: how ${char.name} and ${other.name} are connected`}
                    >
                      {rel.masked && !rel.kindShown && rel.seenIn ? `Seen in “${rel.seenIn}”` : style.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {events.length > 0 && onSelectEventId && (
          <section>
            <PanelHeading>Appears in</PanelHeading>
            <EventLinks events={events.slice(0, 6)} onSelectEventId={onSelectEventId} />
          </section>
        )}
      </div>
    </>
  );
}

function RelPanel({
  rel,
  a,
  b,
  events,
  onSelectCharacter,
  onSelectEventId,
  onClose,
}: {
  rel: MaskedRelationship;
  a: Character;
  b: Character;
  events: { id: string; position: number; title: string }[];
  onSelectCharacter: (id: string) => void;
  onSelectEventId?: (id: string) => void;
  onClose: () => void;
}) {
  const style = relStyle(rel);
  return (
    <>
      <div className="border-b border-foreground/25 p-5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-serif text-xl leading-snug">
            <button onClick={() => onSelectCharacter(a.id)} className="text-left underline-offset-4 hover:underline">
              {a.name}
            </button>
            <span className="text-muted-foreground"> and </span>
            <button onClick={() => onSelectCharacter(b.id)} className="text-left underline-offset-4 hover:underline">
              {b.name}
            </button>
          </h4>
          <button
            onClick={onClose}
            aria-label="Close relationship"
            className="-mr-2 -mt-2 flex h-11 w-11 flex-none items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden className="h-2 w-2" style={{ backgroundColor: toneColor(style.tone) }} />
          {style.label}
        </div>
        <p className={cn("mt-3 text-[15px] leading-relaxed", rel.masked && "text-muted-foreground")}>
          {!rel.masked
            ? rel.description
            : rel.kindShown
              ? "The rest of their story opens as you read on."
              : rel.seenIn
                ? `You have seen them together in “${rel.seenIn}”. What they are to each other opens as you read on.`
                : "How they're connected gives something away. It opens as you read on."}
        </p>
      </div>
      {events.length > 0 && onSelectEventId && (
        <div className="overflow-y-auto p-5">
          <PanelHeading>Together in</PanelHeading>
          <EventLinks events={events.slice(0, 8)} onSelectEventId={onSelectEventId} />
        </div>
      )}
    </>
  );
}

function Legend({
  conflict,
  hasScenes,
  hasMasked,
}: {
  conflict: { r: MaskedRelationship; a: Character; b: Character } | null;
  hasScenes: boolean;
  hasMasked: boolean;
}) {
  return (
    <div className="space-y-6 p-5">
      <p className="text-[15px] leading-relaxed">
        Tap a character to see who they are and where they appear. Tap a line to see how two people are connected.
      </p>

      {conflict && (
        <div>
          <PanelHeading>The main conflict</PanelHeading>
          <p className="mt-2.5 font-serif text-lg leading-snug">
            {conflict.a.name} <span className="text-muted-foreground">and</span> {conflict.b.name}
          </p>
          {conflict.r.description && (
            <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{conflict.r.description}</p>
          )}
        </div>
      )}

      <div>
        <PanelHeading>What the lines mean</PanelHeading>
        <ul className="mt-3 space-y-2.5">
          <LegendRow tone="positive" label="Family, friends, lovers, mentors" />
          <LegendRow tone="negative" label="Rivals and enemies" />
          <LegendRow tone="neutral" label={hasMasked ? "Work, acquaintances, or not revealed yet" : "Work and acquaintances"} />
          {hasScenes && <LegendRow tone="neutral" dash="1.5 5" label="Share a scene" />}
        </ul>
      </div>
    </div>
  );
}

function LegendRow({ tone, label, dash }: { tone: RelTone; label: string; dash?: string }) {
  return (
    <li className="flex items-center gap-3">
      <svg width="40" height="6" className="shrink-0" aria-hidden="true">
        <line
          x1="1"
          y1="3"
          x2="39"
          y2="3"
          stroke={toneColor(tone)}
          strokeWidth={2}
          strokeLinecap={dash ? "round" : undefined}
          strokeDasharray={dash ?? (tone === "positive" ? undefined : tone === "negative" ? "6 4" : "2 5")}
        />
      </svg>
      <span className="text-sm text-muted-foreground">{label}</span>
    </li>
  );
}
