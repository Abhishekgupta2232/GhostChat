import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, CheckCircle2, X } from "lucide-react";

export default function ConsentModal({ isOpen, onConfirm, onClose }) {
  const [isAdult, setIsAdult] = useState(false);
  const [agreesTerms, setAgreesTerms] = useState(false);

  if (!isOpen) return null;

  const canProceed = isAdult && agreesTerms;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl border border-accentPrimary/35 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-textMuted hover:text-textMain hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-textMain">18+ & Safety Disclaimer</h2>
            <p className="text-xs text-textMuted">Please confirm before entering anonymous chat</p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-textMuted bg-bgSecondary/80 p-4 rounded-xl border border-borderSubtle mb-5">
          <p>
            <strong className="text-textMain">Zero Storage:</strong> GhostChat does not store messages, IP logs, or personal accounts. Once you disconnect or click Next, your chat vanishes permanently.
          </p>
          <p>
            <strong className="text-textMain">User Responsibility:</strong> Conversations are unmoderated peer-to-peer interactions. You are solely responsible for what you share and how you interact. GhostChat holds zero liability for user behavior.
          </p>
        </div>

        <div className="space-y-3.5 mb-6">
          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={isAdult}
              onChange={(e) => setIsAdult(e.target.checked)}
              className="mt-0.5 w-5 h-5 shrink-0 rounded accent-accentPrimary cursor-pointer"
            />
            <span className="text-sm text-textMain group-hover:text-white leading-snug">
              I confirm that I am <strong>18 years of age or older</strong>.
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={agreesTerms}
              onChange={(e) => setAgreesTerms(e.target.checked)}
              className="mt-0.5 w-5 h-5 shrink-0 rounded accent-accentPrimary cursor-pointer"
            />
            <span className="text-sm text-textMain group-hover:text-white leading-snug">
              I accept full responsibility for my actions and agree to the{" "}
              <Link to="/terms" target="_blank" className="text-accentPrimary underline">
                Terms
              </Link>{" "}
              &{" "}
              <Link to="/guidelines" target="_blank" className="text-accentPrimary underline">
                Community Guidelines
              </Link>
              .
            </span>
          </label>
        </div>

        <button
          type="button"
          disabled={!canProceed}
          onClick={onConfirm}
          className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            canProceed
              ? "bg-gradient-to-r from-accentPrimary to-accentSecondary text-white shadow-lg shadow-accentPrimary/25 hover:opacity-95 cursor-pointer"
              : "bg-white/10 text-textMuted cursor-not-allowed"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          I Agree — Enter GhostChat
        </button>
      </div>
    </div>
  );
}