import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { DnaGlyph } from "@/components/DnaGlyph";
import { bookInk, definingAxes } from "@/lib/dna-glyph";
import {
  arrangeBooks,
  shelfDims,
  shelfGlyph,
  shelfLayout,
  shelfToggleClass,
  spineSize,
  type ArrangeMode,
  type Shelf3DBook,
  type ShelfDims,
} from "@/lib/shelf3d";
import { cn } from "@/lib/utils";
import "./Shelf3D.css";

/**
 * Shelf3D: the reader's books as a 3D shelf you thumb along (2026-12-01).
 * Replaces the finished-books grid on the signed-in home and the list on
 * /shelf. The book nearest the centre turns to show its cover (DNA glyph on
 * the book's own ink); `renderDetail` draws the Reading-room row for it
 * underneath. Ordering and layout maths live in src/lib/shelf3d.ts.
 *
 * Performance: React renders the books once per order; dragging and easing
 * write transforms straight to the DOM from one requestAnimationFrame loop,
 * so nothing re-renders per frame. Only the detail row re-renders, when the
 * centred book changes.
 */

const ARRANGE_KEY = "nv:shelf-arrange";
const MODES: ArrangeMode[] = ["recent", "author", "shape"];
const GHOST_FILL = 8;

function readArrange(): ArrangeMode {
  try {
    const v = window.localStorage.getItem(ARRANGE_KEY);
    return v === "author" || v === "shape" ? v : "recent";
  } catch {
    return "recent";
  }
}

function surname(author: string): string {
  const words = (author || "").split(/,|&| and /i)[0].trim().split(/\s+/);
  return words[words.length - 1] ?? "";
}

const Book = memo(function Book({ b, i, dims }: { b: Shelf3DBook; i: number; dims: ShelfDims }) {
  const dna = shelfGlyph(b);
  // no DNA: a plain spine in the page ink (navy on paper, paper on navy)
  const ink = dna ? bookInk(dna) : { ink: "hsl(var(--foreground))", onInk: "hsl(var(--background))" };
  const { w, h } = spineSize(b.title, dims);
  const style = {
    width: w,
    height: h,
    "--nvs-ink": ink.ink,
    "--nvs-on": ink.onInk,
    "--nvs-w": `${w}px`,
    "--nvs-h": `${h}px`,
    "--nvs-d": `${dims.D}px`,
    "--nvs-fs": `${Math.min(14, Math.max(10, w * 0.32)).toFixed(1)}px`,
  } as CSSProperties;
  return (
    <div className="nvs-book" data-i={i} data-w={w} style={style}>
      <div className="nvs-face nvs-spine">
        {b.status === "reading" && <i className="nvs-ribbon" />}
        {dna && <DnaGlyph analysis={dna} variant="plate" size={w - 12} className="nvs-mark" />}
        <span className="nvs-spine-title font-serif">{b.title}</span>
        <span className="nvs-spine-author font-mono">{surname(b.author)}</span>
        {b.status === "finished" && b.rating !== null && (
          <span className="nvs-spine-rating font-mono">{b.rating}</span>
        )}
      </div>
      <div className="nvs-face nvs-cover" style={{ padding: dims.compact ? 14 : 18 }}>
        <div className="nvs-cover-kicker font-mono">
          <span>{dna ? (dna.bookType === "nonfiction" ? "NON-FICTION" : "FICTION") : " "}</span>
          <span>NOVELVIZ</span>
        </div>
        {dna ? (
          <DnaGlyph analysis={dna} variant="plate" size={Math.round(dims.D * 0.6)} className="nvs-cover-glyph" />
        ) : (
          <span className="nvs-cover-initial font-serif">{b.title.charAt(0).toUpperCase()}</span>
        )}
        <h3 className="nvs-cover-title font-serif" style={{ fontSize: dims.compact ? 17 : 22 }}>
          {b.title}
        </h3>
        <div className="nvs-cover-author">{b.author}</div>
      </div>
      <div className="nvs-face nvs-top" />
    </div>
  );
});

const Books = memo(function Books({ order, dims }: { order: Shelf3DBook[]; dims: ShelfDims }) {
  const ghosts = order.length > 0 ? Math.max(0, GHOST_FILL - order.length) : 0;
  return (
    <>
      {order.map((b, i) => (
        <Book key={b.key} b={b} i={i} dims={dims} />
      ))}
      {Array.from({ length: ghosts }, (_, j) => (
        <div key={`ghost-${j}`} className="nvs-ghost" style={{ width: dims.wMin + 8, height: Math.round(dims.H * 0.86) }}>
          {j === 0 && <span>Room for more</span>}
        </div>
      ))}
    </>
  );
});

export function Shelf3D({
  books,
  onOpen,
  renderDetail,
  toolbar,
  recentLabel = "Recently added",
  empty,
  label = "Your books",
  className,
}: {
  books: Shelf3DBook[];
  /** tap on the open book, or Enter on the shelf */
  onOpen: (book: Shelf3DBook) => void;
  /** the Reading-room row under the shelf, for the centred book */
  renderDetail?: (book: Shelf3DBook) => ReactNode;
  /** extra controls on the left of the control row (e.g. status filters) */
  toolbar?: ReactNode;
  recentLabel?: string;
  /** shown in place of the shelf when there are no books */
  empty?: ReactNode;
  label?: string;
  className?: string;
}) {
  const [arrange, setArrange] = useState<ArrangeMode>(readArrange);
  const order = useMemo(() => arrangeBooks(books, arrange), [books, arrange]);
  const [compact, setCompact] = useState(false);
  const dims = useMemo(() => shelfDims(compact ? 360 : 1024), [compact]);
  const [current, setCurrent] = useState(0);
  const reduce = useMemo(
    () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  // Everything the animation loop reads lives in refs, so the loop never
  // holds a stale closure and never triggers a React render per frame.
  const st = useRef({
    pos: 0,
    target: 0,
    vel: 0,
    raf: 0,
    width: 0,
    current: -1,
    currentKey: null as string | null,
    els: [] as HTMLElement[],
    widths: [] as number[],
    ghosts: [] as HTMLElement[],
    order: order,
    dims: dims,
    drag: { active: false, startX: 0, startPos: 0, lastX: 0, lastT: 0, moved: 0, downIdx: -1 },
  });
  st.current.order = order;
  st.current.dims = dims;

  const engine = useRef({
    paint() {
      const s = st.current;
      const d = s.dims;
      const W = s.width;
      const { centers, open, end } = shelfLayout(s.widths, s.pos, d, reduce);
      for (let i = 0; i < s.els.length; i++) {
        const el = s.els[i];
        const cx = centers[i] + W / 2;
        if (cx < -d.D || cx > W + d.D) {
          el.style.visibility = "hidden";
          continue;
        }
        el.style.visibility = "";
        const o = open[i];
        const w = s.widths[i];
        el.style.transform =
          `translate3d(${(cx - w / 2).toFixed(1)}px,${(-d.lift * o).toFixed(1)}px,` +
          `${(-d.D / 2 + o * (d.D / 2 - w / 2 + d.forward)).toFixed(1)}px) ` +
          `rotateZ(${(-3.5 * o).toFixed(2)}deg) rotateY(${(-90 * o).toFixed(2)}deg)`;
        el.style.setProperty("--nvs-s1", (o * 0.45).toFixed(3));
        el.style.setProperty("--nvs-s2", ((1 - o) * 0.35).toFixed(3));
      }
      s.ghosts.forEach((g, j) => {
        g.style.transform = `translate3d(${(end + W / 2 + j * (d.wMin + 8 + d.gap)).toFixed(1)}px,0,0)`;
      });
      const n = s.order.length;
      const r = Math.max(0, Math.min(n - 1, Math.round(s.pos)));
      if (n > 0 && r !== s.current) {
        s.current = r;
        s.currentKey = s.order[r]?.key ?? null;
        setCurrent(r);
      }
    },
    tick() {
      const s = st.current;
      if (!s.drag.active) {
        const diff = s.target - s.pos;
        s.pos += reduce ? diff : diff * 0.16;
        if (Math.abs(diff) < 0.001) s.pos = s.target;
      }
      engine.current.paint();
      s.raf = !s.drag.active && s.pos === s.target ? 0 : requestAnimationFrame(engine.current.tick);
    },
    kick() {
      if (!st.current.raf) st.current.raf = requestAnimationFrame(engine.current.tick);
    },
    go(t: number) {
      const n = st.current.order.length;
      st.current.target = Math.max(0, Math.min(n - 1, Math.round(t)));
      engine.current.kick();
    },
  });

  // New order or size: collect the freshly rendered books and keep the same
  // book in the middle (falls back to the first).
  useLayoutEffect(() => {
    const s = st.current;
    const world = worldRef.current;
    if (!world) return;
    s.els = Array.from(world.querySelectorAll<HTMLElement>(".nvs-book"));
    s.widths = s.els.map((el) => Number(el.dataset.w) || dims.wMin);
    s.ghosts = Array.from(world.querySelectorAll<HTMLElement>(".nvs-ghost"));
    if (stageRef.current) s.width = stageRef.current.clientWidth;
    const idx = s.currentKey ? order.findIndex((b) => b.key === s.currentKey) : -1;
    s.pos = s.target = idx < 0 ? 0 : idx;
    s.current = -1;
    engine.current.paint();
  }, [order, dims]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      st.current.width = stage.clientWidth;
      setCompact(stage.clientWidth > 0 && stage.clientWidth < 640);
      engine.current.paint();
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(stage);
    // Sideways wheel / trackpad swipe moves the shelf; vertical scroll still
    // scrolls the page (shift+wheel also moves the shelf).
    let settle = 0;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      const s = st.current;
      s.target = Math.max(-0.3, Math.min(s.order.length - 0.7, s.target + d / 90));
      engine.current.kick();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => engine.current.go(st.current.target), 140);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    const s = st.current;
    return () => {
      ro?.disconnect();
      stage.removeEventListener("wheel", onWheel);
      window.clearTimeout(settle);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
    // the stage only exists while there are books
  }, [order.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const step = () => (dims.wMin + dims.wMax) / 2 + dims.gap;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = st.current;
    const hit = (e.target as HTMLElement).closest<HTMLElement>(".nvs-book");
    s.drag = {
      active: true,
      startX: e.clientX,
      startPos: s.pos,
      lastX: e.clientX,
      lastT: performance.now(),
      moved: 0,
      downIdx: hit ? Number(hit.dataset.i) : -1,
    };
    s.vel = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.classList.add("nvs-drag");
    engine.current.kick();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    const d = s.drag;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    d.moved = Math.max(d.moved, Math.abs(dx));
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    s.vel = 0.8 * s.vel + 0.2 * ((-(e.clientX - d.lastX) / step() / dt) * 16);
    d.lastX = e.clientX;
    d.lastT = now;
    const n = s.order.length - 1;
    let p = d.startPos - dx / step();
    if (p < 0) p *= 0.35;
    if (p > n) p = n + (p - n) * 0.35;
    s.pos = p;
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    const d = s.drag;
    if (!d.active) return;
    d.active = false;
    e.currentTarget.classList.remove("nvs-drag");
    if (d.moved < 6 && d.downIdx >= 0) {
      if (d.downIdx === Math.round(s.pos)) onOpen(s.order[d.downIdx]);
      else engine.current.go(d.downIdx);
    } else {
      engine.current.go(s.pos + (reduce ? 0 : s.vel * 4));
    }
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = st.current;
    const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (move) {
      e.preventDefault();
      engine.current.go(Math.round(s.target) + move);
    } else if (e.key === "Home") {
      e.preventDefault();
      engine.current.go(0);
    } else if (e.key === "End") {
      e.preventDefault();
      engine.current.go(s.order.length - 1);
    } else if (e.key === "Enter" && s.order.length) {
      onOpen(s.order[Math.round(s.target)]);
    }
  };

  const pick = (m: ArrangeMode) => {
    setArrange(m);
    try {
      window.localStorage.setItem(ARRANGE_KEY, m);
    } catch {
      /* private mode: just don't remember */
    }
  };

  const shown = order[Math.min(current, order.length - 1)];
  const labels: Record<ArrangeMode, string> = { recent: recentLabel, author: "Author", shape: "Shape" };

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">{toolbar}</div>
        {books.length > 1 && (
          <div role="group" aria-label="Arrange by" className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-muted-foreground">Arrange by</span>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={arrange === m}
                onClick={() => pick(m)}
                className={shelfToggleClass(arrange === m)}
                title={m === "shape" ? "Books with similar DNA stand together" : undefined}
              >
                {labels[m]}
              </button>
            ))}
          </div>
        )}
      </div>

      {order.length === 0 ? (
        <div className="mt-4">{empty}</div>
      ) : (
        <>
          <div
            ref={stageRef}
            className="nvs-stage"
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={`${label}. Drag, swipe, or use the arrow keys; Enter opens the book.`}
            style={
              {
                "--nvs-stage-h": `${dims.H + dims.plank + 48}px`,
                "--nvs-plank": `${dims.plank}px`,
              } as CSSProperties
            }
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
          >
            <div ref={worldRef} className="nvs-world" aria-hidden="true">
              <Books order={order} dims={dims} />
            </div>
            <div className="nvs-plank" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 text-[13px] text-muted-foreground">
            <span>
              <span className="font-medium tabular-nums text-foreground">
                {Math.min(current, order.length - 1) + 1} / {order.length}
              </span>
              <span className="hidden sm:inline"> · Drag, swipe or use ← →. Tap a spine to pull it out.</span>
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Previous book"
                onClick={() => engine.current.go(Math.round(st.current.target) - 1)}
                className="h-9 w-11 border border-foreground/30 text-lg leading-none hover:border-foreground"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next book"
                onClick={() => engine.current.go(Math.round(st.current.target) + 1)}
                className="h-9 w-11 border border-foreground/30 text-lg leading-none hover:border-foreground"
              >
                →
              </button>
            </div>
          </div>
          {/* Announce only which book is shown. Making the whole panel live
              re-read the entire card on every edit inside it (a11y review 2026-12-20, R2). */}
          {renderDetail && shown && (
            <>
              <span aria-live="polite" className="sr-only">
                {[shown.title, shown.author].filter(Boolean).join(", ")}
              </span>
              <div>{renderDetail(shown)}</div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/**
 * The Reading-room row under the shelf: glyph left, book right (the approved
 * orientation: the glyph sits beside the title, never above it).
 */
export function ShelfReadingRoom({
  book,
  eyebrow,
  badges,
  words,
  children,
}: {
  book: Shelf3DBook;
  eyebrow: ReactNode;
  badges?: ReactNode;
  /** the reader's own words about it */
  words?: ReactNode;
  /** actions row */
  children?: ReactNode;
}) {
  const dna = shelfGlyph(book);
  const defining = dna ? definingAxes(dna, 3) : [];
  return (
    <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border border-foreground bg-card p-4 md:gap-x-10 md:p-8">
      <div className="w-[84px] md:row-span-2 md:w-[160px]">
        {dna ? (
          <DnaGlyph analysis={dna} variant="page" size={160} className="h-auto w-full" />
        ) : (
          <span className="flex aspect-square w-full items-center justify-center bg-foreground font-serif text-4xl italic text-background">
            {book.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <div className="text-[13px] text-muted-foreground">{eyebrow}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-balance font-serif text-[1.75rem] font-normal leading-[1.05] md:text-[2.5rem]">{book.title}</h3>
          {badges}
        </div>
        <div className="mt-1 text-[15px] text-foreground/80">{book.author || "Unknown author"}</div>
        {defining.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {defining.map((a) => (
              <span key={a.id} className="whitespace-nowrap rounded-full border border-foreground/25 px-2.5 py-0.5 text-[13px]">
                {a.short}
                <b className="ml-1.5 font-semibold tabular-nums">{a.score}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      {/* Phones: the full width of the card. Beside the glyph, "Want to read" overlapped its neighbour. */}
      {(words || children) && (
        <div className="col-span-2 flex flex-col gap-4 md:col-span-1 md:col-start-2">
          {words}
          {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </div>
      )}
    </div>
  );
}

export default Shelf3D;
