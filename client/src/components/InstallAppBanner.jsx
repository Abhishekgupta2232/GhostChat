import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Download, X, Smartphone, Share } from "lucide-react";

export default function InstallAppBanner({ isChatActive }) {
  const location = useLocation();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    // Slide down smoothly right after page opens
    const slideTimer = setTimeout(() => {
      setVisible(true);
    }, 350);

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
      clearTimeout(slideTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (location.pathname !== "/" || isChatActive || isInstalled || dismissed) {
    return null;
  }

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => {
      setDismissed(true);
    }, 260);
  };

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
    <div
      className={`fixed top-16 sm:top-[72px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md transition-all duration-300 ease-out ${
        visible
          ? "translate-y-0 opacity-100 scale-100"
          : "-translate-y-12 opacity-0 scale-95 pointer-events-none"
      }`}
    >
      <div className="rounded-2xl p-3 sm:p-3.5 bg-[#121224]/95 backdrop-blur-2xl border border-accentPrimary/60 shadow-[0_18px_45px_rgba(0,0,0,0.85),0_0_24px_rgba(139,92,246,0.25)]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accentPrimary to-accentSecondary flex items-center justify-center shrink-0 shadow-lg shadow-accentPrimary/30 relative">
              <Smartphone className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#121224] animate-pulse" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs sm:text-sm font-bold text-white truncate">
                  Install GhostChat App
                </p>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-[9px] font-mono font-semibold text-emerald-300 shrink-0">
                  APP
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate mt-0.5">
                Instant 1-tap fullscreen access on your phone
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-xs font-bold shadow-md shadow-accentPrimary/30 hover:brightness-110 active:scale-95 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>

            <button
              type="button"
              onClick={handleDismiss}
              title="Close notification"
              aria-label="Close install notification"
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fallback instructions for iOS Safari / browsers without native prompt */}
        {showIosGuide && !deferredPrompt && (
          <div className="mt-2.5 pt-2.5 border-t border-white/15 text-[11px] text-slate-200 flex items-center gap-2">
            <Share className="w-4 h-4 text-accentSecondary shrink-0" />
            {isIos ? (
              <span>
                Tap <strong className="text-white">Share</strong> in Safari, then choose{" "}
                <strong className="text-white">Add to Home Screen</strong>.
              </span>
            ) : (
              <span>
                Tap browser menu (<strong className="text-white">⋮</strong>) →{" "}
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