"use client";

import { useEffect, useState } from "react";

const DISMISS_KEY = "shop_install_tip_dismissed";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
};

export function InstallTip() {
  const [dismissed, setDismissed] = useState(true);
  const [isIOS, setIsIOS] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const standalone = window.matchMedia("(display-mode: standalone)").matches;
      const alreadyDismissed = localStorage.getItem(DISMISS_KEY) === "1";
      setDismissed(standalone || alreadyDismissed);
      setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent));
    });

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    dismiss();
  }

  if (dismissed) return null;
  if (!isIOS && !installEvent) return null;

  return (
    <div className="no-print mx-auto mt-6 w-full max-w-5xl px-6">
      <div className="flex items-start justify-between gap-3 rounded-xl border border-black/10 bg-white p-4 text-sm dark:border-white/10 dark:bg-neutral-900">
        <div>
          <p className="font-medium">Add Tea Shop to your home screen</p>
          <p className="mt-1 text-neutral-500">
            {isIOS
              ? "Tap the Share icon, then \"Add to Home Screen\" for one-tap access."
              : "Install this app for quicker, full-screen access."}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {!isIOS && installEvent && (
            <button
              onClick={handleInstall}
              className="rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white dark:bg-white dark:text-black"
            >
              Install
            </button>
          )}
          <button
            onClick={dismiss}
            className="rounded-md border border-black/10 px-3 py-1.5 text-xs font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
