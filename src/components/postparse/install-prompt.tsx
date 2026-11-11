"use client";

import { useEffect, useRef, useState } from "react";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "postparse_install_dismissed";

export function InstallPrompt() {
  const deferredPrompt = useRef<InstallEvent | null>(null);
  const dismissedThisVisit = useRef(false);
  const [mode, setMode] = useState<"hidden" | "native" | "ios" | "installed">(
    "hidden",
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    let active = true;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISSED_KEY) === "true";
    } catch {
      // Private browsing may disable storage. Keep the banner usable in memory.
    }
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const isStandalone = () =>
      displayMode.matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    const beforeInstall = (event: Event) => {
      event.preventDefault();
      if (dismissed || dismissedThisVisit.current || isStandalone()) return;
      deferredPrompt.current = event as InstallEvent;
      setMessage("");
      setMode("native");
    };
    const installed = () => {
      deferredPrompt.current = null;
      setBusy(false);
      setMessage("");
      setMode("installed");
    };
    const displayChanged = () => {
      if (isStandalone()) setMode("hidden");
    };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", installed);
    displayMode.addEventListener("change", displayChanged);

    // Defer browser-only detection until after hydration.
    queueMicrotask(() => {
      if (!active || dismissed || isStandalone() || deferredPrompt.current)
        return;
      const isIos =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (isIos) setMode("ios");
    });

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Installation is optional; registration failures must not block the app.
        });
    }

    return () => {
      active = false;
      deferredPrompt.current = null;
      window.removeEventListener("beforeinstallprompt", beforeInstall);
      window.removeEventListener("appinstalled", installed);
      displayMode.removeEventListener("change", displayChanged);
    };
  }, []);

  function dismiss() {
    dismissedThisVisit.current = true;
    deferredPrompt.current = null;
    setMode("hidden");
    try {
      localStorage.setItem(DISMISSED_KEY, "true");
    } catch {
      // Dismissal still works for this page when persistent storage is blocked.
    }
  }

  async function install() {
    const prompt = deferredPrompt.current;
    if (!prompt || busy) return;
    deferredPrompt.current = null;
    setBusy(true);
    try {
      // The browser prompt is invoked only by this explicit user action.
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "dismissed") dismiss();
      else setMode((current) => (current === "installed" ? current : "hidden"));
    } catch {
      setMessage(
        "Installation is unavailable right now. You can keep using PostParse in your browser.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (mode === "hidden") return null;

  return (
    <aside
      aria-label="Install PostParse"
      className="mx-auto w-full max-w-3xl rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 basis-56" role="status">
          <p className="font-semibold">
            {mode === "installed"
              ? "PostParse is installed."
              : "Keep PostParse close."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "installed"
              ? "Open it from your home screen or app launcher."
              : mode === "ios"
                ? "In Safari, open Share, then choose Add to Home Screen. If needed, turn on Open as Web App, then tap Add."
                : "Add PostParse to your device for quick access. You’ll still need an internet connection."}
          </p>
          {message && <p className="mt-2 text-sm">{message}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {mode === "native" && !message && (
            <button
              type="button"
              onClick={() => void install()}
              disabled={busy}
              className="min-h-11 rounded-lg bg-primary-deep px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
            >
              {busy ? "Opening install options…" : "Install PostParse"}
            </button>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="min-h-11 rounded-lg px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {mode === "installed" ? "Done" : "Not now"}
          </button>
        </div>
      </div>
    </aside>
  );
}
