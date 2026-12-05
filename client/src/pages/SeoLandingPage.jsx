import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Zap,
  Ghost,
  Lock,
  Globe,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  UserPlus,
  Camera
} from "lucide-react";

const PAGE_CONFIG = {
  "omegle-alternative": {
    path: "/omegle-alternative",
    metaTitle: "Best Omegle Alternative (2026) — Free Random Chat Without Login | GhostChat",
    metaDescription:
      "Looking for the best Omegle alternative? GhostChat offers free anonymous random text chat, interest matching, Smart Vanish Mode, and zero database logs—no login required.",
    badge: "Top Rated Omegle Alternative",
    heroTitlePrefix: "The Best Free",
    heroTitleHighlight: "Omegle Alternative",
    heroSubtitle:
      "Meet random strangers worldwide or match by shared hobbies with zero signup, zero database storage, Smart Vanish Mode, and instant skip—built for pure privacy.",
    ctaText: "Start Random Chat Now",
    comparisonTitle: "GhostChat vs. Traditional Stranger Chat Sites",
    rows: [
      { feature: "Account / Email / Phone Required", ghost: "Never (0-Click Start)", others: "Often Required" },
      { feature: "Chat History & Message Storage", ghost: "Pure Server RAM (Zero Logs)", others: "Saved on Cloud Servers" },
      { feature: "Smart Vanish Mode (Auto-Delete)", ghost: "Built-in (Last 3 Seen)", others: "Not Available" },
      { feature: "Interest Tag Matching + Fallback", ghost: "Included Free", others: "Limited / Paywalled" },
      { feature: "Private Friend Invite Link & QR", ghost: "Included Free", others: "Not Available" },
      { feature: "Screenshot Detection Alert", ghost: "Real-Time Alert", others: "Not Available" }
    ],
    highlights: [
      {
        icon: <Globe className="w-5 h-5 text-emerald-400" />,
        title: "Instant Global Stranger Matching",
        desc: "Pair in seconds with people from the US, UK, India, Europe, and worldwide using random mode or comma-separated interest tags."
      },
      {
        icon: <Ghost className="w-5 h-5 text-accentPrimary" />,
        title: "Zero-Log RAM Architecture",
        desc: "Unlike legacy Omegle clones that log IP metadata and chat transcripts, GhostChat keeps active rooms strictly in volatile RAM and wipes everything on disconnect."
      },
      {
        icon: <Camera className="w-5 h-5 text-rose-400" />,
        title: "Vanish Mode & Screenshot Alerts",
        desc: "Toggle Instagram-style rolling Vanish Mode anytime and receive instant inline alerts if a screenshot is captured."
      }
    ],
    faqs: [
      {
        q: "Why is GhostChat considered a safer Omegle alternative?",
        a: "GhostChat requires zero registration, stores zero messages in any database, includes automated spam-link protection, and lets you skip, block, or enable Vanish Mode in a single tap."
      },
      {
        q: "Can I match with strangers who share my interests like on Omegle?",
        a: "Yes. Add up to 8 interest tags such as music, coding, anime, movies, or gaming, and GhostChat pairs you with matching users—with an automatic 10-second fallback to random online users if the queue is quiet."
      },
      {
        q: "Does GhostChat work on Android and iPhone browsers without an app?",
        a: "Yes, GhostChat runs smoothly in Chrome, Safari, and mobile browsers with swipe-to-reply, emoji reactions, and an optional home-screen install shortcut."
      }
    ]
  },
  "anonymous-chat-without-login": {
    path: "/anonymous-chat-without-login",
    metaTitle: "Anonymous Chat Without Login — Free Private Stranger Chat | GhostChat",
    metaDescription:
      "Start an anonymous chat without login, registration, or email. GhostChat runs 100% in ephemeral server RAM with disposable ghost handles and private QR rooms.",
    badge: "100% No-Signup Ephemeral Chat",
    heroTitlePrefix: "Free",
    heroTitleHighlight: "Anonymous Chat Without Login",
    heroSubtitle:
      "No email, no phone number, no password, and no permanent chat history. Claim an auto-generated ghost handle and start chatting privately in seconds.",
    ctaText: "Chat Anonymously Now",
    comparisonTitle: "Why Anonymous Chat Without Login Matters",
    rows: [
      { feature: "Signup / Password / OAuth", ghost: "Zero Login Required", others: "Email or Social Login" },
      { feature: "Identity & Profile Tracking", ghost: "Disposable Session Handle", others: "Persistent User Profile" },
      { feature: "Database Message Retention", ghost: "Zero Database (RAM Only)", others: "Stored Indefinitely" },
      { feature: "1-on-1 Private Invite Rooms", ghost: "Instant Link & QR Code", others: "Requires Friend Account" },
      { feature: "Mobile Swipe-to-Reply & Reactions", ghost: "Full Support", others: "Basic Text Box" }
    ],
    highlights: [
      {
        icon: <Lock className="w-5 h-5 text-amber-400" />,
        title: "Zero Personal Data Footprint",
        desc: "You never hand over an email address, phone number, or social login. Close the browser tab and your session ceases to exist."
      },
      {
        icon: <UserPlus className="w-5 h-5 text-cyan-400" />,
        title: "Private Friend Rooms via Link or QR",
        desc: "Need a private 1-on-1 chat with a friend without creating accounts? Generate a disposable room link or QR code and talk off the record."
      },
      {
        icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
        title: "Built-In Anti-Spam & Block Controls",
        desc: "Rate limiting, Link Guard filtering, and instant 1-click Block & Skip keep anonymous conversations clean and spam-free."
      }
    ],
    faqs: [
      {
        q: "How does anonymous chat without login work on GhostChat?",
        a: "When you open GhostChat, the server assigns a temporary random ghost handle in RAM. You can optionally choose a country badge or interest tags and start chatting immediately without creating an account."
      },
      {
        q: "Are my anonymous chat messages saved anywhere?",
        a: "No. GhostChat uses a zero-database architecture. Messages pass through volatile server memory in real time and are permanently erased when either user disconnects."
      },
      {
        q: "Can I chat privately with a friend without logging in?",
        a: "Yes. Click 'Create Invite Link' on the home page to generate a unique private room URL and QR code that your friend can open directly in their browser."
      }
    ]
  }
};

export default function SeoLandingPage({ slug = "omegle-alternative" }) {
  const data = PAGE_CONFIG[slug] || PAGE_CONFIG["omegle-alternative"];

  useEffect(() => {
    document.title = data.metaTitle;

    let descTag = document.querySelector('meta[name="description"]');
    if (!descTag) {
      descTag = document.createElement("meta");
      descTag.setAttribute("name", "description");
      document.head.appendChild(descTag);
    }
    descTag.setAttribute("content", data.metaDescription);

    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement("link");
      canonicalTag.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute("href", `https://ghost-chat-virid.vercel.app${data.path}`);

    return () => {
      document.title = "GhostChat — Free Anonymous Random Chat Without Login (Zero-Log)";
    };
  }, [data]);

  return (
    <div className="max-w-4xl w-full mx-auto py-6 sm:py-10 space-y-12">
      {/* Hero Section */}
      <section className="glass-panel rounded-3xl p-6 sm:p-10 border border-white/10 text-center space-y-5 relative overflow-hidden">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-accentPrimary/15 border border-accentPrimary/35 text-xs font-semibold text-accentPrimary">
          <Sparkles className="w-3.5 h-3.5" />
          {data.badge}
        </span>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
          {data.heroTitlePrefix}{" "}
          <span className="bg-gradient-to-r from-accentPrimary to-accentSecondary bg-clip-text text-transparent">
            {data.heroTitleHighlight}
          </span>
        </h1>

        <p className="text-sm sm:text-base text-textMuted max-w-2xl mx-auto leading-relaxed">
          {data.heroSubtitle}
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/#setup-card"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white font-bold text-sm sm:text-base shadow-xl shadow-accentPrimary/25 hover:brightness-110 transition-all"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>{data.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/about"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold text-textMuted hover:text-white transition-colors"
          >
            How Zero-Log RAM Works
          </Link>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.highlights.map((item, idx) => (
          <div
            key={idx}
            className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-accentPrimary/40 transition-all space-y-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center">
              {item.icon}
            </div>
            <h2 className="font-bold text-base text-white">{item.title}</h2>
            <p className="text-xs text-textMuted leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Comparison Table */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            {data.comparisonTitle}
          </h2>
          <p className="text-xs sm:text-sm text-textMuted mt-1">
            See how GhostChat compares against conventional random chat platforms.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-textMuted">
                <th className="py-3 px-3 font-semibold">Feature</th>
                <th className="py-3 px-3 font-bold text-accentPrimary">GhostChat</th>
                <th className="py-3 px-3 font-semibold">Other Chat Sites</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.rows.map((row, i) => (
                <tr key={i} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-3 text-white font-medium">{row.feature}</td>
                  <td className="py-3 px-3 text-emerald-400 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {row.ghost}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-textMuted">
                    <span className="inline-flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-400/70 shrink-0" />
                      {row.others}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Keyword FAQs */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {data.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="glass-panel rounded-2xl p-5 border border-white/10 space-y-1.5"
            >
              <h3 className="font-bold text-sm sm:text-base text-white">{faq.q}</h3>
              <p className="text-xs sm:text-sm text-textMuted leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal SEO Cross-Links */}
      <section className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-textMuted">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
          <Link to="/" className="text-accentPrimary hover:underline font-medium">
            Home (Start Chatting)
          </Link>
          <Link to="/omegle-alternative" className="text-accentPrimary hover:underline font-medium">
            Omegle Alternative
          </Link>
          <Link to="/anonymous-chat-without-login" className="text-accentPrimary hover:underline font-medium">
            Anonymous Chat Without Login
          </Link>
          <Link to="/video" className="text-accentPrimary hover:underline font-medium">
            Random Video Chat
          </Link>
        </div>
        <Link
          to="/"
          className="px-4 py-2 rounded-xl bg-accentPrimary/20 hover:bg-accentPrimary/30 border border-accentPrimary/40 text-white font-semibold shrink-0"
        >
          Launch GhostChat →
        </Link>
      </section>
    </div>
  );
}