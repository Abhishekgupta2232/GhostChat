import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Ghost, Share2, Check, Palette } from "lucide-react";

const THEMES = [
  { id: "midnight", label: "Midnight Ghost", dot: "bg-violet-500" },
  { id: "cyber", label: "Cyber Mist", dot: "bg-cyan-400" },
  { id: "emerald", label: "Emerald Void", dot: "bg-emerald-400" }
];

export default function Navbar({ theme, setTheme, onlineCount }) {
  const [copied, setCopied] = useState(false);
  const location = useLocation();

  const handleScrollToSetupCard = () => {
    const scrollToCard = () => {
      const cardEl = document.getElementById("setup-card");
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    if (location.pathname === "/") {
      scrollToCard();
    } else {
      setTimeout(scrollToCard, 100);
    }
  };

  const handleShareInvite = async () => {
    const shareUrl = window.location.origin;
    const shareText = "Chat anonymously with random strangers worldwide — zero login, zero history on GhostChat!";

    if (navigator.share) {
      try {
        await navigator.share({
          title: "GhostChat — Anonymous Random Chat",
          text: shareText,
          url: shareUrl
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-borderSubtle">
      <div className="max-w-5xl mx-auto px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-3">
        {/* Brand Logo & Text */}
        <Link
          to="/"
          onClick={handleScrollToSetupCard}
          className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink cursor-pointer"
        >
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-accentPrimary to-accentSecondary flex items-center justify-center shadow-lg shadow-accentPrimary/20 shrink-0">
            <Ghost className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm sm:text-lg tracking-tight leading-none truncate">
              Ghost<span className="text-accentPrimary">Chat</span>
            </span>
            <span className="hidden sm:block text-[10px] text-textMuted tracking-wider uppercase mt-0.5 truncate">
              Zero-Log Ephemeral
            </span>
          </div>
        </Link>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          {/* Live Online Counter (Visible on both Mobile & Desktop) */}
          <div
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-bgSecondary/90 border border-borderSubtle text-[11px] sm:text-xs font-medium shrink-0"
            title="Active ghosts online right now"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="font-mono font-semibold text-textMain">{onlineCount}</span>
            <span className="text-textMuted">Online</span>
          </div>

          {/* 3-Theme Switcher */}
          <div className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-full bg-bgSecondary/90 border border-borderSubtle shrink-0">
            <Palette className="w-3.5 h-3.5 text-textMuted hidden sm:block" />
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                title={t.label}
                aria-label={`Switch to ${t.label} theme`}
                className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full transition-transform ${t.dot} ${
                  theme === t.id
                    ? "ring-2 ring-white scale-110"
                    : "opacity-55 hover:opacity-100"
                }`}
              />
            ))}
          </div>

          {/* Invite Button */}
          <button
            type="button"
            onClick={handleShareInvite}
            className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-accentPrimary/15 hover:bg-accentPrimary/25 border border-accentPrimary/35 text-xs font-medium text-textMain transition-colors shrink-0"
            title="Share GhostChat invite link"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-accentPrimary" />
                <span className="hidden sm:inline">Invite</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}