import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Download, X, Smartphone, Share } from "lucide-react";

export default function InstallAppBanner({ isChatActive }) {
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already running as an installed PWA
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Show only on Home page, when not in active chat, not already installed, and not dismissed in this visit
  if (location.pathname !== "/" || isChatActive || isInstalled || dismissed) {
    return null;
  }

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowIosGuide((prev) => !prev);
    }
  };

  return (
    <div className="max-w-2xl w-full mx-auto px-4 pt-3 sm:pt-4">
      <div className="glass-panel rounded-2xl p-3 sm:p-3.5 border border-accentPrimary/40 bg-[#10101e]/95 shadow-lg shadow-accentPrimary/10">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-accentPrimary to-accentSecondary flex items-center justify-center shrink-0 shadow-md shadow-accentPrimary/25">
              <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  Download GhostChat App
                </p>
                <span className="hidden xs:inline-block px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 shrink-0">
                  Instant • 0MB
                </span>
              </div>
              <p className="text-[11px] text-textMuted truncate">
                Add to home screen for 1-tap fullscreen anonymous chat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-xs font-bold shadow-md shadow-accentPrimary/25 hover:brightness-110 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              title="Close for now"
              aria-label="Dismiss install banner"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-textMuted hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fallback instructions for iOS Safari / browsers without native prompt */}
        {showIosGuide && !deferredPrompt && (
          <div className="mt-2.5 pt-2.5 border-t border-white/10 text-[11px] text-slate-300 flex items-center gap-2">
            <Share className="w-4 h-4 text-accentSecondary shrink-0" />
            {isIos ? (
              <span>
                Tap the <strong className="text-white">Share</strong> button in Safari, then choose{" "}
                <strong className="text-white">Add to Home Screen</strong>.
              </span>
            ) : (
              <span>
                Open your browser menu (<strong className="text-white">⋮</strong>) and tap{" "}
                <strong className="text-white">Install app</strong> or{" "}
                <strong className="text-white">Add to Home screen</strong>.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}