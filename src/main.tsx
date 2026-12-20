import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installChunkReloadHandlers } from "@/lib/chunkReload";
import { installErrorReporting } from "@/lib/reportError";
import { trackSessionStart } from "@/lib/track";

// Must run before the first dynamic import can fail. Covers the stale-chunk
// failures that never reach the ErrorBoundary in App.tsx — Vite's own
// modulepreload errors and import() rejections raised from event handlers.
installChunkReloadHandlers();
installErrorReporting();
// Beta retention is "came back on day 2–7": a session_start per tab session is what defines it.
trackSessionStart();

createRoot(document.getElementById("root")!).render(<App />);
