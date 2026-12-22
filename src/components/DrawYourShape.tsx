import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { MatchList } from "@/components/MatchList";
import { inkFor, petal, petalPath } from "@/lib/dna-glyph";
import {
  type Answers, QUALITIES, QUESTIONS, booksNear, countAnswers, findMatches, nextQuestion, scoreAt, sentenceForDrawing, tasteFrom,
} from "@/lib/drawn-shape";
import type { DnaAxisId } from "@/lib/novel-types";
import { SHAPE_BOOKS, type ShapeBook } from "@/lib/shape-books";
import { keepForSignUp, readShapeDraft, saveShapeDraft, type ShapeDraft } from "@/lib/shape-store";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const SKY = "#5BA3D9";
const COVERS = 9;
const BY_SLUG = new Map(SHAPE_BOOKS.map((b) => [b.slug, b]));
const TONE = QUALITIES.findIndex((q) => q.id === "tonal_register");
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const LINK = cn("min-h-[44px] px-2 text-[15px] underline underline-offset-4", FOCUS);

/** Where a stop sits round the glyph, in % of its box (the box leaves room for the stops). */
const RIM = (107 / 232) * 100;
const stopAt = (i: number) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 6;
  return { left: `${50 + RIM * Math.cos(a)}%`, top: `${50 + RIM * Math.sin(a)}%` };
};
/** A finger inside this part of the box scrolls the page; outside it, it turns the circle. */
const INNER = 0.34;

type Screen = "draw" | "pick" | "result";

/**
 * "Draw your shape": go round the glyph, set what you like, get a shape and
 * three books. It explains the twelve qualities by letting people use them.
 * Everything is worked out in the browser: no server, no AI, no cost.
 *
 * It lays itself out by its own width: side by side when there is room (the
 * home page on a computer), stacked when not (a phone, a narrow column).
 */
export function DrawYourShape({
  initial,
  title = "Every book has a shape. Draw yours.",
  haveTitles,
  askForBooks = true,
  onChange,
  onSave,
  onCancel,
}: {
  initial?: ShapeDraft | null;
  title?: string;
  /** never suggest these */
  haveTitles?: string[];
  /** offer "Add three books you loved"; off when we already know what they read */
  askForBooks?: boolean;
  onChange?: (draft: ShapeDraft) => void;
  onSave: (draft: ShapeDraft) => Promise<void> | void;
  onCancel?: () => void;
}) {
  const [answers, setAnswers] = useState<Answers>(initial?.answers ?? {});
  const [loved, setLoved] = useState<string[]>(() => (initial?.loved ?? []).filter((s) => BY_SLUG.has(s)));
  const [screen, setScreen] = useState<Screen>(initial?.done ? "result" : "draw");
  const [at, setAt] = useState<DnaAxisId>(QUESTIONS[0]);
  const [picks, setPicks] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const root = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(!!initial);
  const wide = useWide(root);

  const axis = QUALITIES.findIndex((q) => q.id === at);
  const quality = QUALITIES[axis];
  const place = answers[at];
  const touched = place !== undefined;
  const question = QUESTIONS.indexOf(at);
  const following = nextQuestion(at, answers);

  const shownBooks = screen === "pick" ? picks : loved;
  const read = useMemo(() => shownBooks.map((s) => ({ scores: BY_SLUG.get(s)!.scores })), [shownBooks]);
  const taste = useMemo(() => tasteFrom(answers, read), [answers, read]);
  const matches = useMemo(
    () => (screen === "result" ? findMatches(taste, [...(haveTitles ?? []), ...loved.map((s) => BY_SLUG.get(s)!.title)]) : []),
    [screen, taste, haveTitles, loved],
  );

  const begin = () => {
    if (started.current) return;
    started.current = true;
    track("shape_started");
  };
  const update = (next: Partial<ShapeDraft>) => onChange?.({ answers, loved, done: false, ...next });

  const answer = (v: number | null) => {
    begin();
    const { [at]: _before, ...rest } = answers;
    const next = v === null ? rest : { ...answers, [at]: v };
    setAnswers(next);
    update({ answers: next });
  };
  const show = (next: Screen) => {
    setScreen(next);
    setFailed(false);
    // Tall on a phone: bring the top of the new screen back into view.
    const el = root.current;
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      if (el && el.getBoundingClientRect().top < 0) {
        const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView?.({ block: "start", behavior: still ? "auto" : "smooth" });
      }
    });
  };
  const finish = (books: string[]) => {
    setLoved(books);
    show("result");
    update({ loved: books, done: true });
    track("shape_drawn", { answers: countAnswers(answers), loved: books.length });
  };
  const next = () => {
    begin();
    if (following) setAt(following);
    else finish(loved);
  };
  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave({ answers, loved, done: true });
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  // ── Looks: paper when stacked, all navy when side by side ──
  const solid = cn("min-h-[52px] w-full px-4 text-[17px] font-medium disabled:opacity-60", FOCUS, wide ? "bg-background text-foreground hover:bg-background/90" : "bg-foreground text-background hover:bg-foreground/90");
  const outlined = cn("min-h-[52px] w-full border px-4 text-base font-medium", FOCUS, wide ? "border-background hover:bg-background/10" : "border-foreground hover:bg-foreground/[0.06]");
  const quiet = wide ? "text-background/80" : "text-muted-foreground";
  const nothingYet = countAnswers(answers) === 0 && loved.length === 0;

  const glyph = (
    <GlyphPetals taste={taste} here={screen === "draw" ? axis : null} label={`Your shape so far, ${taste.filter((t) => t !== null).length} of 12 qualities known.`} />
  );

  return (
    <section
      ref={root}
      aria-label="Draw your shape"
      className={cn("scroll-mt-4 border border-foreground", wide ? "flex min-h-[600px] items-center gap-6 bg-foreground px-6 py-6 text-background" : "flex flex-col bg-card")}
    >
      {!(screen === "pick" && !wide) && (
        <div className={cn("flex flex-none flex-col items-center", wide ? "w-[320px] px-1" : "bg-foreground px-4 pb-3 pt-5 text-background")}>
          {!wide && screen === "draw" && <h2 className="w-full text-balance font-serif text-[1.875rem] font-normal leading-[1.1]">{title}</h2>}
          {screen === "draw" ? (
            <Circle at={axis} answers={answers} onGo={(i) => { begin(); setAt(QUALITIES[i].id); }}>
              {glyph}
            </Circle>
          ) : (
            <div className={cn("relative aspect-square w-full", !wide && "max-w-[250px]")}>{glyph}</div>
          )}
        </div>
      )}

      <div className={cn("flex min-w-0 flex-1 flex-col", !wide && "p-4 pb-5")}>
        {screen === "draw" && (
          <>
            {wide && <h2 className="mb-2 text-[15px] font-semibold">{title}</h2>}
            <div className="flex items-baseline justify-between gap-3">
              <h3 ref={headingRef} tabIndex={-1} className={cn("font-serif font-normal leading-[1.1] outline-none", wide ? "text-[2.125rem]" : "text-[1.75rem]")}>
                {quality.name}
              </h3>
              <span className={cn("flex-none text-sm", quiet)}>{question >= 0 ? `${question + 1} of ${QUESTIONS.length}` : "Optional"}</span>
            </div>
            <label htmlFor="nv-draw" className="mt-1.5 min-h-[48px] text-base leading-[1.45]">{quality.ask}</label>
            <input
              id="nv-draw"
              type="range"
              min={0}
              max={100}
              value={place ?? 50}
              onChange={(e) => answer(Number(e.target.value))}
              aria-valuetext={!touched ? "Not set" : place < 36 ? quality.low : place > 64 ? quality.high : "In between"}
              className={cn("h-11 w-full cursor-pointer", FOCUS, wide ? "accent-[#5BA3D9]" : "accent-[hsl(var(--foreground))]")}
            />
            <div className="-mt-1 flex justify-between gap-4 text-sm font-semibold">
              <span>{quality.low}</span>
              <span className="text-right">{quality.high}</span>
            </div>
            <p className="mt-3 min-h-[50px] text-[15px] leading-[1.45]">
              {at === "ending_openness" ? (
                "No examples here: they would give endings away."
              ) : (
                <>
                  Around here: <em className="font-serif text-[17px]">{booksNear(at, place ?? 50).map((b) => b.title).join(", ")}</em>
                </>
              )}
            </p>
            <div className="mb-3 mt-1 flex min-h-[44px] items-center justify-between gap-3">
              <p className={cn("text-sm leading-snug", quiet)}>Go round the circle to meet all twelve qualities.</p>
              {touched && (
                <button type="button" onClick={() => answer(null)} className={cn(LINK, "flex-none text-sm")}>
                  Clear
                </button>
              )}
            </div>
            <button type="button" onClick={next} className={solid}>
              {!following ? "See my shape" : touched || question < 0 ? "Next" : "No preference"}
            </button>
            {onCancel && <button type="button" onClick={onCancel} className={cn(LINK, "mt-1 self-center")}>Cancel</button>}
          </>
        )}

        {screen === "pick" && (
          <>
            <h2 ref={headingRef} tabIndex={-1} className={cn("font-serif font-normal leading-[1.1] outline-none", wide ? "text-[1.625rem]" : "text-[1.875rem]")}>
              Three books you loved
            </h2>
            <div className={cn("mt-3 grid grid-cols-3 gap-2", wide ? "auto-rows-[104px]" : "auto-rows-[152px]")}>
              {SHAPE_BOOKS.slice(page * COVERS, page * COVERS + COVERS).map((b) => (
                <Cover
                  key={b.slug}
                  book={b}
                  on={picks.includes(b.slug)}
                  small={wide}
                  onTap={() => setPicks((p) => (p.includes(b.slug) ? p.filter((s) => s !== b.slug) : p.length < 3 ? [...p, b.slug] : p))}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPage((n) => (n + 1) % Math.ceil(SHAPE_BOOKS.length / COVERS))} className={outlined}>
                Other books
              </button>
              <button type="button" disabled={picks.length < 3} onClick={() => finish(picks)} className={solid}>
                {picks.length < 3 ? `${picks.length} of 3` : "See my shape"}
              </button>
            </div>
            <button type="button" onClick={() => show("result")} className={cn(LINK, "mt-1 self-center")}>Back</button>
          </>
        )}

        {screen === "result" && (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="text-balance font-serif text-[1.75rem] font-normal leading-[1.15] outline-none">
              {sentenceForDrawing(answers, read)}
            </h2>
            {matches.length > 0 && (
              <>
                <p className="mb-2 mt-4 text-[15px] font-semibold">Three to start with</p>
                <MatchList matches={matches} source="drawn_shape" onNavy={wide} />
              </>
            )}
            <div className="mt-4 flex flex-col gap-2">
              {!nothingYet && (
                <button type="button" disabled={saving} onClick={save} className={cn(solid, "flex items-center justify-center gap-2")}>
                  {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                  Save my shape
                </button>
              )}
              {askForBooks && (
                <button type="button" onClick={() => { setPicks(loved); show("pick"); }} className={nothingYet ? solid : outlined}>
                  {loved.length ? "Change the three books" : "Add three books you loved"}
                </button>
              )}
              {loved.length > 0 && <p className={cn("text-center text-sm", quiet)}>Your three books go on your shelf too.</p>}
              {failed && <p role="alert" className="text-center text-sm font-medium">Couldn't save your shape. Try again.</p>}
              <div className="flex justify-center gap-4">
                <button type="button" onClick={() => { setAt(QUESTIONS[0]); show("draw"); }} className={LINK}>Change my shape</button>
                {onCancel && <button type="button" onClick={onCancel} className={LINK}>Cancel</button>}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** Side by side from here up. Measured on the element, not the window: it also sits in columns. */
const WIDE_FROM = 620;
function useWide(ref: React.RefObject<HTMLElement>): boolean {
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWide(el.offsetWidth >= WIDE_FROM);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return wide;
}

/** The rim of the glyph as a control: twelve stops, to tap, drag past, or walk with the arrow keys. */
function Circle({ at, answers, onGo, children }: { at: number; answers: Answers; onGo: (i: number) => void; children: ReactNode }) {
  const stops = useRef<Array<HTMLButtonElement | null>>([]);
  const turning = useRef(false);

  const nearest = (e: PointerEvent<HTMLDivElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * INNER) return null;
    return (Math.round((Math.atan2(y, x) + Math.PI / 2) / (Math.PI / 6)) + 12) % 12;
  };
  const turn = (e: PointerEvent<HTMLDivElement>) => {
    const i = nearest(e);
    if (i !== null && i !== at) onGo(i);
    return i !== null;
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i + 11, ArrowUp: i + 11, Home: 0, End: 11 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onGo(to % 12);
    stops.current[to % 12]?.focus();
  };

  return (
    <div
      role="group"
      aria-label="The twelve qualities"
      className="relative aspect-square w-full max-w-[340px] select-none"
      onPointerDown={(e) => { turning.current = turn(e); }}
      onPointerMove={(e) => { if (turning.current) turn(e); }}
      onPointerUp={() => { turning.current = false; }}
      onPointerCancel={() => { turning.current = false; }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") turning.current = false; }}
    >
      {/* The rim takes the finger; the disc on top of its middle gives it back to the page. */}
      <span aria-hidden="true" className="absolute -inset-3 touch-none rounded-full" />
      <span aria-hidden="true" className="absolute rounded-full" style={{ inset: `${(0.5 - INNER) * 100}%` }} />
      <div className="pointer-events-none absolute inset-0">{children}</div>
      {QUALITIES.map((q, i) => {
        const on = i === at;
        const set = q.id in answers;
        const size = on ? 20 : QUESTIONS.includes(q.id) ? 13 : 9;
        return (
          <button
            key={q.id}
            ref={(el) => { stops.current[i] = el; }}
            type="button"
            tabIndex={on ? 0 : -1}
            aria-label={q.name}
            aria-pressed={on}
            title={q.name}
            onClick={() => onGo(i)}
            onKeyDown={(e) => onKey(e, i)}
            className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center outline-none"
            style={stopAt(i)}
          >
            <span
              aria-hidden="true"
              className="block rounded-full border-2 transition-[width,height] group-hover:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-background group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-foreground motion-reduce:transition-none"
              style={{ width: size, height: size, borderColor: on || set ? SKY : "hsl(var(--background))", background: on ? "hsl(var(--background))" : set ? SKY : "hsl(var(--foreground))" }}
            />
          </button>
        );
      })}
    </div>
  );
}

/** The shape itself: known qualities in sky blue, the rest faint at the middle book's length. */
function GlyphPetals({ taste, here, label }: { taste: Array<number | null>; here: number | null; label: string }) {
  return (
    <svg viewBox="-16 -16 232 232" className="h-full w-full" role="img" aria-label={label}>
      <circle cx={100} cy={100} r={94} fill="none" stroke="hsl(var(--background))" strokeOpacity={0.35} strokeWidth={0.7} strokeDasharray="1.5 2.5" />
      {taste.map((t, i) => (
        <path
          key={i}
          d={petal(i, t ?? scoreAt(i, 50))}
          fill={t === null ? "hsl(var(--background))" : SKY}
          fillOpacity={t !== null ? 1 : i === here ? 0.35 : 0.14}
          stroke={i === here ? "hsl(var(--background))" : "none"}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ))}
      <circle cx={100} cy={100} r={3.4} fill="hsl(var(--background))" />
    </svg>
  );
}

function Cover({ book, on, small, onTap }: { book: ShapeBook; on: boolean; small: boolean; onTap: () => void }) {
  const ink = inkFor(book.title, book.scores[TONE]);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={book.title}
      onClick={onTap}
      className={cn("flex flex-col justify-between overflow-hidden border border-foreground p-2 text-left", FOCUS, on && "ring-[3px] ring-[#5BA3D9]")}
      style={{ backgroundColor: ink.ink, color: ink.onInk }}
    >
      <svg viewBox="0 0 200 200" className={small ? "h-9 w-9" : "h-16 w-16"} aria-hidden="true">
        <path d={petalPath(book.scores)} fill="currentColor" />
      </svg>
      <span className={cn("line-clamp-3 font-serif italic leading-[1.08]", small ? "text-[13px]" : "text-sm")}>{book.title}</span>
      {!small && <span className="min-h-[16px] text-xs font-semibold">{on ? "Loved it" : ""}</span>}
    </button>
  );
}

/** Signed out, on the home page: kept in this browser; saving goes through sign-up. */
export function DrawYourShapeAtHome() {
  const navigate = useNavigate();
  const [initial] = useState(readShapeDraft);
  return (
    <DrawYourShape
      initial={initial}
      onChange={saveShapeDraft}
      onSave={(draft) => {
        keepForSignUp(draft); // PendingShape finishes it
        track("shape_saved", { answers: countAnswers(draft.answers), loved: draft.loved.length, signed_in: false });
        navigate("/auth?next=/");
      }}
    />
  );
}

export default DrawYourShapeAtHome;
