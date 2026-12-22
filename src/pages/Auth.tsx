import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { NovelVizLogo } from "@/components/NovelVizLogo";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/track";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { readPendingSave } from "@/lib/pending-save";
import { waitingShape } from "@/lib/shape-store";

type Mode = "signin" | "signup";

// Set after any successful sign-in on this device, so a returning reader lands
// on "Sign in" and a brand-new one on "Create account" (UX review 2026-12-20:
// the page always opened as "Welcome back", even for people with no account).
const KNOWN_READER_KEY = "nv_known_reader";
const isKnownReader = () => {
  try {
    return localStorage.getItem(KNOWN_READER_KEY) === "1";
  } catch {
    return false;
  }
};

const Auth = () => {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(() => {
    const m = params.get("mode");
    if (m === "signin" || m === "signup") return m;
    return isKnownReader() ? "signin" : "signup";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  const { session, loading } = useAuth();
  const navigate = useNavigate();
  // Only same-site paths: "/x" but not "//evil.com" or "/\\evil.com" (security review 2026-12-20).
  // `next` is also put into OAuth/email redirect URLs as `${origin}${next}`,
  // where "@evil.com" would change the host.
  const rawNext = params.get("next") ?? "";
  // A new reader goes home, where the first-run "pick 3 books" step lives; a
  // returning one goes to their shelf.
  const next = /^\/(?![\/\\])/.test(rawNext) ? rawNext : mode === "signup" ? "/" : "/shelf";
  const [formError, setFormError] = useState<string | null>(null);
  // They came here from "Save to shelf": say the book is being kept for them.
  const [keeping] = useState(() => (rawNext ? readPendingSave()?.title ?? null : null));
  // ...or from "Save my shape".
  const [shape] = useState(waitingShape);
  // ...or from "Sign in to save" on a note: say their words are safe.
  const noteOn = (useLocation().state as { noteOn?: string } | null)?.noteOn;

  useEffect(() => {
    if (!loading && session) {
      try {
        localStorage.setItem(KNOWN_READER_KEY, "1");
      } catch { /* ignore */ }
      navigate(next, { replace: true });
    }
  }, [loading, session, next, navigate]);

  const handleEmail = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${next}`,
            data: { display_name: displayName || email.split("@")[0] },
          },
        });
        if (error) throw error;
        track("signup", { method: "email" });
        // With "Confirm email" off, signUp returns a session at once and the
        // effect above redirects; only ask for confirmation when it's needed.
        toast.success(data.session ? "Welcome to NovelViz." : "Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setOauthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}${next}`,
        },
      });
      if (error) {
        toast.error("Google sign-in failed: " + error.message);
        setOauthLoading(false);
      }
      // On success Supabase redirects the browser — no further action needed here.
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
      setOauthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Masthead */}
      <header className="ink-border-b">
        <div className="container mx-auto flex items-stretch">
          <Link
            to="/"
            className="group flex items-center gap-3 border-r border-foreground px-4 py-4 transition-colors hover:bg-foreground/10"
          >
            <NovelVizLogo size={48} className="text-foreground transition-colors group-hover:text-[#5ba3d9]" />
            <div className="leading-none">
              <div className="font-sans text-xl font-bold tracking-tight">NovelViz</div>
              <div className="meta mt-1 text-muted-foreground">← Back to home</div>
            </div>
          </Link>
        </div>
      </header>

      <main className="container mx-auto grid grid-cols-12 gap-0">
        <aside className="col-span-12 ink-border-b border-foreground px-4 py-6 md:col-span-2 md:border-b-0 md:border-r md:py-12">
          <div className="meta text-muted-foreground">No. 002</div>
          <div className="display-num mt-2 text-5xl md:text-7xl">02</div>
          <div className="meta mt-3 text-muted-foreground">Section</div>
          <div className="mt-1 font-serif text-sm italic">The Reader's Shelf</div>
        </aside>

        <div className="col-span-12 px-4 py-10 md:col-span-10 md:px-10 md:py-16">
          <div className="meta mb-6 flex items-center gap-3 text-muted-foreground">
            <span className="inline-block h-2 w-2 bg-primary" />
            {mode === "signup" ? "Create your free account" : "Return to Your Shelf"}
            <span className="inline-block h-px w-12 bg-foreground/40" />
            Field Guide No. 001
          </div>

          <h1 className="text-balance font-sans text-4xl font-bold leading-[0.95] tracking-tight md:text-6xl">
            {mode === "signup" ? (
              <>
                Save the books<br />
                <span className="italic font-serif font-normal">you read</span> into a<br />
                <span className="text-primary">single shelf.</span>
              </>
            ) : (
              <>
                Welcome<br />
                <span className="italic font-serif font-normal">back</span> to your<br />
                <span className="text-primary">shelf.</span>
              </>
            )}
          </h1>

          <p className="mt-6 max-w-xl font-serif text-base leading-relaxed text-muted-foreground md:text-lg">
            {noteOn
              ? `${mode === "signup" ? "Create a free account" : "Sign in"} and your note on ${noteOn} is saved. We're keeping it for you.`
              : keeping
              ? mode === "signup"
                ? `Create a free account and ${keeping} goes straight onto your shelf. It takes a minute.`
                : `Sign in and ${keeping} goes straight onto your shelf.`
              : shape
              ? `${mode === "signup" ? "Create a free account" : "Sign in"} and your shape is saved${shape.loved.length ? ", with the three books you loved on your shelf" : ""}. We're keeping it for you.`
              : mode === "signup"
              ? "Save the books you've read, see the shape of your reading, and get recommendations that fit it. Free, and it takes a minute."
              : "Sign in to get back to your shelf, your notes and your recommendations."}
          </p>

          <div className="mt-10 grid max-w-2xl grid-cols-12 gap-0">
            {/* Google */}
            <div className="col-span-12 ink-border bg-card">
              <button
                onClick={handleGoogle}
                disabled={oauthLoading || submitting}
                className="meta flex w-full items-center justify-center gap-3 px-6 py-4 transition-colors hover:bg-foreground/10 disabled:opacity-50"
              >
                {oauthLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden>
                    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
                    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.1 29.5 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                    <path fill="#4CAF50" d="M24 44c5.3 0 10.1-2 13.7-5.3l-6.3-5.3C29.5 35.1 26.9 36 24 36c-5.3 0-9.7-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.4l6.3 5.3C41.7 35.6 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/>
                  </svg>
                )}
                Continue with Google
              </button>
            </div>

            <div className="col-span-12 my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-foreground/30" />
              <span className="meta text-muted-foreground">or with email</span>
              <div className="h-px flex-1 bg-foreground/30" />
            </div>

            {/* Email form */}
            <form onSubmit={handleEmail} className="col-span-12 ink-border bg-card">
              {mode === "signup" && (
                <div className="border-b border-foreground/30 focus-within:ring-2 focus-within:ring-inset focus-within:ring-foreground">
                  <label htmlFor="auth-name" className="block px-4 pt-3">
                    <span className="meta text-muted-foreground">Display name</span>
                  </label>
                  <input
                    id="auth-name"
                    autoComplete="nickname"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="What should we call you?"
                    className="w-full bg-transparent px-4 pb-3 pt-1 font-serif text-base italic placeholder:text-muted-foreground/60 focus:outline-none"
                  />
                </div>
              )}
              <div className="border-b border-foreground/30 focus-within:ring-2 focus-within:ring-inset focus-within:ring-foreground">
                <label htmlFor="auth-email" className="block px-4 pt-3">
                  <span className="meta text-muted-foreground">Email</span>
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? "auth-error" : undefined}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="w-full bg-transparent px-4 pb-3 pt-1 font-sans text-base placeholder:text-muted-foreground/60 focus:outline-none"
                />
              </div>
              <div className="focus-within:ring-2 focus-within:ring-inset focus-within:ring-foreground">
                <label htmlFor="auth-password" className="block px-4 pt-3">
                  <span className="meta text-muted-foreground">Password</span>
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  aria-invalid={formError ? true : undefined}
                  aria-describedby={formError ? "auth-error" : undefined}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent px-4 pb-3 pt-1 font-sans text-base placeholder:text-muted-foreground/60 focus:outline-none"
                />
              </div>
              {formError && (
                <p id="auth-error" role="alert" className="border-t border-foreground/30 px-4 py-3 text-sm text-destructive">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting || oauthLoading}
                className="meta flex w-full items-center justify-center gap-2 border-t border-foreground bg-foreground px-6 py-4 text-background transition-colors hover:bg-ink-blue disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : mode === "signup" ? "→ Create account" : "→ Sign In"}
              </button>
            </form>

            <div className="col-span-12 mt-6">
              <button
                onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
                className={cn(
                  "meta inline-flex items-center gap-2 border border-foreground bg-card px-3 py-2",
                  "hover:bg-foreground/10",
                )}
              >
                {mode === "signin" ? "→ New here? Create an account" : "→ I already have an account"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
