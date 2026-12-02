import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  Users,
  Info,
  Video,
  Wrench,
  CheckCircle2,
  MessageSquarePlus,
  Sparkles
} from "lucide-react";

export default function LegalPages({ type }) {
  if (type === "video") {
    return (
      <div className="max-w-3xl mx-auto w-full py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-textMuted hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to GhostChat Home
        </Link>

        <div className="glass-panel rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden">
          <div className="absolute inset-x-16 top-0 h-[1px] bg-gradient-to-r from-transparent via-accentSecondary/70 to-transparent" />

          {/* Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-xs font-mono font-semibold text-amber-300 mb-5">
            <Wrench className="w-3.5 h-3.5 animate-pulse" />
            <span>PHASE 2 • PAGE UNDER DEVELOPMENT</span>
          </div>

          {/* Icon */}
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-accentPrimary/20 to-accentSecondary/20 border border-accentSecondary/35 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-accentSecondary/10">
            <Video className="w-8 h-8 text-accentSecondary" />
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            GhostChat Live Video —{" "}
            <span className="bg-gradient-to-r from-accentPrimary to-accentSecondary bg-clip-text text-transparent">
              Coming Soon
            </span>
          </h1>

          <p className="text-sm sm:text-base text-textMuted max-w-xl mx-auto mt-3 leading-relaxed">
            Our engineering team is actively building <strong>Phase 2: Peer-to-Peer Anonymous Video Chat</strong>. We are optimizing low-latency WebRTC streams and strict privacy safeguards so you can connect face-to-face without sacrificing anonymity.
          </p>

          {/* Progress Bar */}
          <div className="max-w-md mx-auto mt-7 bg-[#0c0c16] border border-white/10 rounded-2xl p-4 text-left">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-textMuted">Development Progress</span>
              <span className="text-accentSecondary font-bold">65% Complete</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full w-[65%] bg-gradient-to-r from-accentPrimary to-accentSecondary rounded-full" />
            </div>
          </div>

          {/* Upcoming Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left mt-8">
            <div className="bg-[#0c0c16]/90 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Direct Peer-to-Peer WebRTC</span>
              </div>
              <p className="text-xs text-textMuted leading-relaxed">
                Video streams travel directly between peers with zero server recording or cloud storage.
              </p>
            </div>

            <div className="bg-[#0c0c16]/90 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Camera Blur & Mic Mute Controls</span>
              </div>
              <p className="text-xs text-textMuted leading-relaxed">
                Start with blurred camera preview and toggle audio/video anytime during a live session.
              </p>
            </div>

            <div className="bg-[#0c0c16]/90 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Interest-Based Video Pairing</span>
              </div>
              <p className="text-xs text-textMuted leading-relaxed">
                Use the same comma-separated interest tags to match with strangers who share your vibe.
              </p>
            </div>

            <div className="bg-[#0c0c16]/90 border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                <Sparkles className="w-4 h-4 text-accentPrimary shrink-0" />
                <span>18+ Safety & Instant Skip</span>
              </div>
              <p className="text-xs text-textMuted leading-relaxed">
                One-tap Next button, 18+ verification gate, and instant block controls built in from day one.
              </p>
            </div>
          </div>

          {/* CTA Back to Live Text Chat */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white font-bold text-sm shadow-lg shadow-accentPrimary/25 hover:brightness-110 transition-all"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Try Ultra-Fast Text Chat Now (Live)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const contentMap = {
    privacy: {
      title: "Privacy Policy (Zero-Log Architecture)",
      icon: <ShieldCheck className="w-6 h-6 text-accentPrimary" />,
      updated: "December 2026",
      sections: [
        {
          heading: "1. Zero Message & Identity Storage",
          body: "GhostChat is built on a strictly ephemeral, zero-database architecture. We do not require accounts, emails, phone numbers, or passwords. Chat messages, temporary usernames, gender selections, and country flags exist only in volatile server memory (RAM) for the duration of your active session and are permanently destroyed the moment you disconnect or skip to the next stranger."
        },
        {
          heading: "2. Cookies & Local Session Data",
          body: "We use browser sessionStorage solely to remember your 18+ consent confirmation, theme preference, and temporary blocked session IDs during your visit. Once you close your browser tab, session data clears automatically."
        },
        {
          heading: "3. Third-Party Advertising (Google AdSense)",
          body: "GhostChat uses Google AdSense to keep the platform free. Google and its partners may use cookies or web beacons to serve relevant non-intrusive ads based on standard web visits. You can manage your ad personalization preferences anytime via Google Ad Settings."
        }
      ]
    },
    terms: {
      title: "Terms of Use & Zero-Liability Agreement",
      icon: <FileText className="w-6 h-6 text-accentSecondary" />,
      updated: "December 2026",
      sections: [
        {
          heading: "1. 18+ Adult Eligibility Only",
          body: "By accessing or using GhostChat, you strictly affirm that you are at least 18 years of age (or the age of legal majority in your jurisdiction). Minors are strictly prohibited from using this service."
        },
        {
          heading: "2. Sole User Responsibility & Disclaimer",
          body: "GhostChat provides an anonymous peer-to-peer text relay platform. All conversations are generated in real time by independent users. You acknowledge and agree that you are solely responsible for your own conduct, messages, and any personal information you choose to disclose. GhostChat assumes zero liability for user-generated content or interactions."
        },
        {
          heading: "3. Termination of Access",
          body: "Automated anti-spam systems and rate limiters actively monitor traffic patterns. Any attempt to spam, flood, or abuse the service may result in immediate disconnection."
        }
      ]
    },
    guidelines: {
      title: "Community Safety Guidelines",
      icon: <Users className="w-6 h-6 text-emerald-400" />,
      updated: "December 2026",
      sections: [
        {
          heading: "1. Respect Fellow Strangers",
          body: "Treat every stranger with basic human decency. Harassment, hate speech, threats, bullying, or discriminatory abuse are strictly forbidden."
        },
        {
          heading: "2. No NSFW, Explicit Content, or Solicitation",
          body: "GhostChat is designed for safe, engaging text conversations. Explicit sexual content, solicitation, and illegal activities are strictly prohibited."
        },
        {
          heading: "3. Zero Spam & External Link Protection",
          body: "Do not promote external links, social media handles, or commercial advertisements. Our built-in Link Guard automatically blocks URLs during initial messages, and users can immediately block and skip anyone violating these rules."
        }
      ]
    },
    about: {
      title: "About GhostChat",
      icon: <Info className="w-6 h-6 text-accentPrimary" />,
      updated: "December 2026",
      sections: [
        {
          heading: "Spontaneous Conversations Without Digital Footprints",
          body: "GhostChat was created to bring back the magic of spontaneous global conversations without invasive signups, permanent chat logs, or cluttered interfaces. Pick a disposable username, add your favorite topics, and connect instantly with someone new across the world."
        },
        {
          heading: "Built for Speed, Privacy, and Simplicity",
          body: "Powered by real-time WebSockets and an ephemeral in-memory matchmaking engine, GhostChat connects you in milliseconds—whether you want deep late-night discussions, hobby-based chats, or quick icebreakers."
        }
      ]
    }
  };

  const page = contentMap[type] || contentMap.about;

  return (
    <div className="max-w-3xl mx-auto w-full py-4">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-medium text-textMuted hover:text-white mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to GhostChat
      </Link>

      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            {page.icon}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">{page.title}</h1>
            <p className="text-xs text-textMuted">Last updated: {page.updated}</p>
          </div>
        </div>

        <div className="space-y-5">
          {page.sections.map((sec, idx) => (
            <div key={idx} className="space-y-1.5">
              <h2 className="text-base font-semibold text-white">{sec.heading}</h2>
              <p className="text-sm text-textMuted leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}