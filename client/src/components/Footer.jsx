import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Ghost, ShieldCheck, Lock, Sparkles } from "lucide-react";

export default function Footer() {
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

  return (
    <footer className="mt-12 w-full border-t border-white/10 bg-[#06060b]/90 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-white/[0.07]">
          {/* Column 1: Brand & Ephemeral Promise */}
          <div className="space-y-3">
            <Link
              to="/"
              onClick={handleScrollToSetupCard}
              className="inline-flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accentPrimary to-accentSecondary flex items-center justify-center shadow-md shadow-accentPrimary/20 shrink-0">
                <Ghost className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                Ghost<span className="text-accentPrimary">Chat</span>
              </span>
            </Link>
            <p className="text-xs text-textMuted leading-relaxed max-w-xs">
              Free anonymous random text chat without login. Meet strangers globally by interest or random match—zero chat logs, zero accounts, 100% ephemeral.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono text-emerald-400">
              <Lock className="w-3 h-3 shrink-0" />
              <span>RAM-Only • Zero Database Active</span>
            </div>
          </div>

          {/* Column 2: Explore Chat Modes (SEO Internal Links) */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Explore Chat Modes
            </h3>
            <ul className="space-y-2.5 text-xs text-textMuted">
              <li>
                <Link to="/omegle-alternative" className="hover:text-white transition-colors">
                  Omegle Alternative
                </Link>
              </li>
              <li>
                <Link to="/anonymous-chat-without-login" className="hover:text-white transition-colors">
                  Anonymous Chat Without Login
                </Link>
              </li>
              <li>
                <Link to="/random-chat" className="hover:text-white transition-colors">
                  Free Random Chat
                </Link>
              </li>
              <li>
                <Link to="/chat-with-strangers" className="hover:text-white transition-colors">
                  Chat With Strangers
                </Link>
              </li>
              <li>
                <Link to="/private-chat-room" className="hover:text-white transition-colors">
                  Private Chat Room (Link & QR)
                </Link>
              </li>
              <li>
                <Link to="/vanish-mode-chat" className="hover:text-white transition-colors">
                  Smart Vanish Mode Chat
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Platform
            </h3>
            <ul className="space-y-2.5 text-xs text-textMuted">
              <li>
                <Link
                  to="/"
                  onClick={handleScrollToSetupCard}
                  className="hover:text-white transition-colors"
                >
                  Start Anonymous Chat
                </Link>
              </li>
              <li>
                <Link to="/video" className="hover:text-white transition-colors">
                  Video Chat (Coming Soon)
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About GhostChat
                </Link>
              </li>
              <li>
                <Link to="/guidelines" className="hover:text-white transition-colors">
                  Community Safety Rules
                </Link>
              </li>
              <li className="flex items-center gap-1.5 text-textMuted/80">
                <Sparkles className="w-3 h-3 text-accentPrimary shrink-0" />
                <span>18+ Adults Only Platform</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Privacy */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Legal & Policies
            </h3>
            <ul className="space-y-2.5 text-xs text-textMuted">
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy (Zero-Log)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms of Use & Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/guidelines" className="hover:text-white transition-colors">
                  Anti-Spam & Moderation Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[11px] text-textMuted leading-relaxed">
          <div className="flex items-start sm:items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accentPrimary shrink-0 mt-0.5 sm:mt-0" />
            <span>
              © {new Date().getFullYear()} GhostChat. All conversations are ephemeral and unstored.
            </span>
          </div>
          <p className="text-textMuted/75 pl-6 sm:pl-0">
            Users are solely responsible for their own interactions.
          </p>
        </div>
      </div>
    </footer>
  );
}