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
  Camera,
  QrCode,
  MessageSquareDashed,
  Shuffle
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
  },

  "random-chat": {
    path: "/random-chat",
    metaTitle: "Free Random Chat Online — Instant 1-on-1 Text Chat | GhostChat",
    metaDescription:
      "Jump into instant 1-on-1 random chat with people around the world. Match by shared interests or pure luck, use icebreakers, and skip anytime on GhostChat.",
    badge: "Instant Global Queue",
    heroTitlePrefix: "Free Online",
    heroTitleHighlight: "Random Chat",
    heroSubtitle:
      "Connect 1-on-1 with a random stranger in one tap. Break the ice with built-in conversation starters, match by shared hobbies, or press Next anytime.",
    ctaText: "Start Random Chat",
    comparisonTitle: "What Makes GhostChat Random Chat Faster & Cleaner",
    rows: [
      { feature: "Queue Matchmaking Speed", ghost: "Sub-Second WebSocket Pairing", others: "Slow Page Reloads" },
      { feature: "Interest Queue Auto-Fallback", ghost: "10-Second Smart Fallback", others: "Infinite Waiting Spinner" },
      { feature: "Built-in Conversation Icebreakers", ghost: "1-Tap Prompt Generator", others: "Blank Input Box" },
      { feature: "Keyboard & Mobile Skip Shortcuts", ghost: "Double-Esc & Swipe Gestures", others: "Clunky Menus" },
      { feature: "Live Typing & Seen Status", ghost: "3D Delivered / Seen Orb", others: "No Read Receipts" }
    ],
    highlights: [
      {
        icon: <Shuffle className="w-5 h-5 text-accentPrimary" />,
        title: "Random + Interest Hybrid Queue",
        desc: "Choose pure random luck or enter tags like Anime, Coding, or Music—if no tag match is online within 10 seconds, GhostChat smoothly pairs you with an active random user."
      },
      {
        icon: <Zap className="w-5 h-5 text-amber-400" />,
        title: "1-Tap Icebreakers & Spoilers",
        desc: "Never run out of things to say—generate fun icebreaker questions with the lightning button or hide punchlines inside ||spoiler|| tags."
      },
      {
        icon: <Globe className="w-5 h-5 text-emerald-400" />,
        title: "Country Badges & Live Ping",
        desc: "See your partner's selected country flag and real-time connection latency right in the chat header."
      }
    ],
    faqs: [
      {
        q: "How do I skip to the next person in random chat?",
        a: "Click the 'Next' button in the bottom bar or press the Escape key twice on desktop to immediately end the current session and pair with a new stranger."
      },
      {
        q: "Is GhostChat random chat completely free?",
        a: "Yes. Every feature—including interest matching, icebreakers, Vanish Mode, and dark themes—is free to use without subscriptions or coins."
      },
      {
        q: "Can I use random chat on my phone?",
        a: "Yes. GhostChat is mobile-first, supporting swipe-to-reply, tap reactions, and automatic session recovery if you briefly switch apps to check a notification."
      }
    ]
  },

  "chat-with-strangers": {
    path: "/chat-with-strangers",
    metaTitle: "Chat With Strangers Online — Safe, Private & Free | GhostChat",
    metaDescription:
      "Chat with strangers online safely without revealing your identity. GhostChat protects you with Link Guard anti-spam, 1-click Block & Skip, and zero message logs.",
    badge: "Safe & Moderated Stranger Chat",
    heroTitlePrefix: "Talk &",
    heroTitleHighlight: "Chat With Strangers",
    heroSubtitle:
      "Have genuine late-night conversations with interesting people from around the globe—protected by automated spam filtering, disposable handles, and instant block controls.",
    ctaText: "Meet a Stranger Now",
    comparisonTitle: "Safety & Privacy When Chatting With Strangers",
    rows: [
      { feature: "Spam & Phishing Link Protection", ghost: "Automated Link Guard", others: "Flooded With Bot Links" },
      { feature: "Block & Never Re-Match", ghost: "1-Click Session Blocklist", others: "Same Bot Reconnects" },
      { feature: "Personal Identity Exposure", ghost: "Auto-Generated Ghost Alias", others: "Real Name / Username Leaks" },
      { feature: "Chat Transcript Retention", ghost: "Wiped From RAM Immediately", others: "Stored on Server Logs" },
      { feature: "Tab Switch & Screenshot Awareness", ghost: "Real-Time Inline Indicators", others: "No Visibility" }
    ],
    highlights: [
      {
        icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
        title: "Automated Link Guard & Rate Limit",
        desc: "GhostChat blocks suspicious external URLs in early messages and throttles spam floods so you talk to real humans, not bots."
      },
      {
        icon: <Lock className="w-5 h-5 text-cyan-400" />,
        title: "1-Click Block & Skip",
        desc: "If a stranger is rude or unwanted, tap the block icon once—GhostChat disconnects immediately and ensures you never match with them again."
      },
      {
        icon: <Sparkles className="w-5 h-5 text-accentPrimary" />,
        title: "Three Eye-Friendly Dark Themes",
        desc: "Switch anytime between Midnight Ghost, Cyber Mist, and Emerald Void themes designed for comfortable night-time conversations."
      }
    ],
    faqs: [
      {
        q: "How does GhostChat prevent bots when chatting with strangers?",
        a: "Our built-in safety filter blocks promotional links in opening messages and enforces strict message rate limits, cutting down automated spam significantly."
      },
      {
        q: "What happens if I block a stranger on GhostChat?",
        a: "Blocking immediately terminates the chat, wipes the conversation from memory, and adds their session ID to your blocklist so the matchmaking engine will not pair you again."
      },
      {
        q: "Do I need to share my real name or gender?",
        a: "No. You can use any available ghost handle and choose Male, Female, or Other—no verification or personal info is ever requested."
      }
    ]
  },

  "private-chat-room": {
    path: "/private-chat-room",
    metaTitle: "Create a Free Private Chat Room — Disposable Link & QR | GhostChat",
    metaDescription:
      "Create an instant disposable private chat room with a shareable link or QR code. Chat 1-on-1 with a friend with zero signup and zero message history.",
    badge: "Disposable 1-on-1 Rooms",
    heroTitlePrefix: "Create a",
    heroTitleHighlight: "Private Chat Room",
    heroSubtitle:
      "Generate a one-time invite link or QR code in one click. Share it with a friend on WhatsApp or Discord, see live when they enter the lobby, and chat off the record.",
    ctaText: "Create Private Room",
    comparisonTitle: "GhostChat Private Rooms vs. Standard Messaging Apps",
    rows: [
      { feature: "Account or App Install Needed", ghost: "None (Works in Browser)", others: "Both Users Must Register" },
      { feature: "Instant QR Code & Share Link", ghost: "Built-in 1-Click Generator", others: "Requires Contact Sync" },
      { feature: "Live Waiting Lobby Notification", ghost: "Instant 'Friend Joined' Alert", others: "No Lobby Control" },
      { feature: "Server Database Storage", ghost: "Zero Logs (RAM Only)", others: "Cloud Backup / Metadata" },
      { feature: "Vanish Mode & Screenshot Alert", ghost: "Supported Inside Room", others: "Limited / App-Dependent" }
    ],
    highlights: [
      {
        icon: <QrCode className="w-5 h-5 text-cyan-400" />,
        title: "Shareable Link & Scannable QR",
        desc: "Tap 'Create Invite Link' on the home page to generate a 6-character room code, copyable URL, and scannable QR code for nearby phones."
      },
      {
        icon: <UserPlus className="w-5 h-5 text-emerald-400" />,
        title: "Live Host Waiting Lobby",
        desc: "Know the exact second your friend opens the link—their ghost handle appears on your screen with a green 'Start Chat Now' button."
      },
      {
        icon: <Ghost className="w-5 h-5 text-accentPrimary" />,
        title: "Zero Trace After Exit",
        desc: "Once either friend clicks Exit or closes the tab, the private room and every message vanish permanently from server memory."
      }
    ],
    faqs: [
      {
        q: "How do I create a private chat room for a friend?",
        a: "Go to the GhostChat home page, scroll to the 'Invite a Friend (Private Room)' card, and click 'Create Invite Link'. Share the link or QR code with your friend and click 'Start Chat Now' once they join."
      },
      {
        q: "How long does an invite link stay active before we start?",
        a: "Pending private invite links stay active for 15 minutes so you have plenty of time to share the link via WhatsApp, Telegram, or email."
      },
      {
        q: "Can a third person join our private chat room?",
        a: "No. Each private room is strictly locked to 1 host and 1 guest—once your friend joins, anyone else opening the link is blocked from entering."
      }
    ]
  },

  "vanish-mode-chat": {
    path: "/vanish-mode-chat",
    metaTitle: "Vanish Mode Chat Online — Self-Destructing Messages | GhostChat",
    metaDescription:
      "Experience Smart Vanish Mode chat online without an account. Only the latest 3 seen messages stay visible while older messages automatically self-destruct.",
    badge: "Instagram-Style Rolling Vanish",
    heroTitlePrefix: "Smart",
    heroTitleHighlight: "Vanish Mode Chat",
    heroSubtitle:
      "Have truly off-the-record conversations. When Vanish Mode is active, only the latest 3 seen messages stay visible—older seen messages disappear automatically as you chat.",
    ctaText: "Try Vanish Mode Chat",
    comparisonTitle: "How GhostChat Smart Vanish Mode Works",
    rows: [
      { feature: "Rolling Message Auto-Delete", ghost: "Keeps Latest 3 Seen Messages", others: "Deletes Immediately or Never" },
      { feature: "Mutual Transparency Notification", ghost: "Notifies Both Sides Instantly", others: "Silent / Unclear" },
      { feature: "Screenshot Detection Alert", ghost: "Inline Camera Alert Banner", others: "Not Available in Web Chat" },
      { feature: "Turn Off to Wipe Everything", ghost: "Instant Full Vanish Wipe", others: "Messages Stay in History" },
      { feature: "Account Required", ghost: "Zero Login Needed", others: "Requires Account" }
    ],
    highlights: [
      {
        icon: <MessageSquareDashed className="w-5 h-5 text-accentPrimary" />,
        title: "Never Lose Context While Vanishing",
        desc: "Instead of deleting text before you can read it, Smart Vanish Mode keeps the last 3 seen messages on screen and erases older ones as the conversation moves forward."
      },
      {
        icon: <Camera className="w-5 h-5 text-rose-400" />,
        title: "Real-Time Screenshot Alerts",
        desc: "If either person captures a screenshot during the chat, both screens immediately display a visual alert banner."
      },
      {
        icon: <Lock className="w-5 h-5 text-emerald-400" />,
        title: "One-Tap Wipe",
        desc: "Turning Vanish Mode off—or disconnecting from the chat—wipes all vanish messages from both screens and server RAM immediately."
      }
    ],
    faqs: [
      {
        q: "How do I turn on Vanish Mode in GhostChat?",
        a: "Once connected to a stranger or friend, click the Ghost ('Vanish') icon in the top-right header of the chat window. Both users are notified immediately."
      },
      {
        q: "Why does GhostChat keep the last 3 seen messages in Vanish Mode?",
        a: "Keeping the latest 3 seen messages lets you follow fast replies naturally without losing context, while older messages vanish one by one behind you."
      },
      {
        q: "Does the other person know if I take a screenshot?",
        a: "Yes. GhostChat detects screenshot shortcuts and mobile capture gestures and posts an instant alert inside the chat for both users."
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
            See how GhostChat compares against conventional chat platforms.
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
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3.5">
          <Link to="/" className="text-accentPrimary hover:underline font-medium">
            Home
          </Link>
          <Link to="/omegle-alternative" className="text-accentPrimary hover:underline font-medium">
            Omegle Alternative
          </Link>
          <Link to="/anonymous-chat-without-login" className="text-accentPrimary hover:underline font-medium">
            Anonymous Chat
          </Link>
          <Link to="/random-chat" className="text-accentPrimary hover:underline font-medium">
            Random Chat
          </Link>
          <Link to="/chat-with-strangers" className="text-accentPrimary hover:underline font-medium">
            Chat With Strangers
          </Link>
          <Link to="/private-chat-room" className="text-accentPrimary hover:underline font-medium">
            Private Chat Room
          </Link>
          <Link to="/vanish-mode-chat" className="text-accentPrimary hover:underline font-medium">
            Vanish Mode Chat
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