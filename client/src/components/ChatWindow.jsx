import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  SkipForward,
  LogOut,
  Zap,
  Reply,
  Ban,
  X,
  Loader2,
  Wifi,
  EyeOff,
  Sparkles,
  AlertTriangle,
  Ghost,
  Camera
} from "lucide-react";
import { socket } from "../utils/socket";
import { getRandomIcebreaker } from "../data/icebreakers";

const REACTION_EMOJIS = ["❤️", "😂", "👍", "🔥", "😮"];

function PartnerFlag({ country }) {
  const code = country?.code;
  if (!code || code === "UN") {
    return <span className="text-sm leading-none">{country?.flag || "🌍"}</span>;
  }
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt={country?.name || code}
      className="w-4 h-3 object-cover rounded-[2px] inline-block shrink-0"
    />
  );
}

// 3D Blinking Status Orb (Red = Delivered, Green = Seen) shown ONLY on user's latest sent message
function StatusOrb3D({ seen }) {
  return (
    <div
      title={seen ? "Seen by stranger" : "Delivered to stranger"}
      className="mt-1 flex items-center gap-1.5 pr-1 select-none"
    >
      <span className="relative flex h-3 w-3 items-center justify-center">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            seen ? "bg-emerald-400" : "bg-rose-500"
          }`}
        />
        <span
          style={{
            background: seen
              ? "radial-gradient(circle at 32% 28%, #a7f3d0 0%, #10b981 48%, #065f46 100%)"
              : "radial-gradient(circle at 32% 28%, #fecdd3 0%, #f43f5e 48%, #881337 100%)",
            boxShadow: seen
              ? "0 0 8px rgba(16, 185, 129, 0.85), inset 0 1px 1px rgba(255,255,255,0.8)"
              : "0 0 8px rgba(244, 63, 94, 0.85), inset 0 1px 1px rgba(255,255,255,0.8)"
          }}
          className="relative inline-flex rounded-full h-2.5 w-2.5 transition-all duration-300"
        />
      </span>
      <span
        className={`text-[10px] font-mono tracking-wide ${
          seen ? "text-emerald-400" : "text-rose-400"
        }`}
      >
        {seen ? "Seen" : "Delivered"}
      </span>
    </div>
  );
}

// Cute 3D Glossy Ghost Avatars: Male (White/Ice), Female (Cute Pink), Other (Neon Lavender)
function CuteGhostAvatar({ gender = "Other" }) {
  if (gender === "Male") {
    return (
      <div className="relative shrink-0">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl p-[2px] bg-gradient-to-br from-white via-sky-300 to-blue-500 shadow-lg shadow-sky-500/25">
          <div className="w-full h-full rounded-[14px] bg-gradient-to-b from-[#162238] to-[#0b111e] flex items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 64 64" className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-[0_4px_6px_rgba(255,255,255,0.2)]">
              <defs>
                <radialGradient id="maleGhost3D" cx="35%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="65%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </radialGradient>
              </defs>
              <path
                d="M32 10 C19 10, 12 20, 12 33 L12 51 C12 53, 14.5 54, 16 52.8 L21.5 48.5 L26.5 52.8 C27.5 53.6, 28.8 53.6, 29.8 52.8 L32 50.8 L34.2 52.8 C35.2 53.6, 36.5 53.6, 37.5 52.8 L42.5 48.5 L48 52.8 C49.5 54, 52 53, 52 51 L52 33 C52 20, 45 10, 32 10 Z"
                fill="url(#maleGhost3D)"
              />
              <ellipse cx="24" cy="18" rx="5" ry="2.5" transform="rotate(-22 24 18)" fill="#ffffff" fillOpacity="0.85" />
              <circle cx="25.5" cy="30" r="3.2" fill="#0f172a" />
              <circle cx="38.5" cy="30" r="3.2" fill="#0f172a" />
              <circle cx="24.5" cy="28.8" r="1.1" fill="#ffffff" />
              <circle cx="37.5" cy="28.8" r="1.1" fill="#ffffff" />
              <path d="M28.5 36.5 Q32 39.5 35.5 36.5" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <ellipse cx="21" cy="34.5" rx="2.5" ry="1.5" fill="#38bdf8" fillOpacity="0.45" />
              <ellipse cx="43" cy="34.5" rx="2.5" ry="1.5" fill="#38bdf8" fillOpacity="0.45" />
            </svg>
          </div>
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-[#10101c]" />
      </div>
    );
  }

  if (gender === "Female") {
    return (
      <div className="relative shrink-0">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl p-[2px] bg-gradient-to-br from-pink-300 via-pink-500 to-rose-500 shadow-lg shadow-pink-500/30">
          <div className="w-full h-full rounded-[14px] bg-gradient-to-b from-[#2c1226] to-[#140914] flex items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 64 64" className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-[0_4px_6px_rgba(244,114,182,0.3)]">
              <defs>
                <radialGradient id="femaleGhost3D" cx="35%" cy="28%" r="70%">
                  <stop offset="0%" stopColor="#ffe4f2" />
                  <stop offset="55%" stopColor="#f9a8d4" />
                  <stop offset="100%" stopColor="#ec4899" />
                </radialGradient>
              </defs>
              <path
                d="M32 11 C19 11, 12 21, 12 34 L12 51 C12 53, 14.5 54, 16 52.8 L21.5 48.5 L26.5 52.8 C27.5 53.6, 28.8 53.6, 29.8 52.8 L32 50.8 L34.2 52.8 C35.2 53.6, 36.5 53.6, 37.5 52.8 L42.5 48.5 L48 52.8 C49.5 54, 52 53, 52 51 L52 34 C52 21, 45 11, 32 11 Z"
                fill="url(#femaleGhost3D)"
              />
              <path d="M40 13 C37 10, 35 15, 39 16 C35 17, 37 22, 40 18 Z" fill="#fb7185" />
              <path d="M42 13 C45 10, 47 15, 43 16 C47 17, 45 22, 42 18 Z" fill="#fb7185" />
              <circle cx="41" cy="16" r="1.8" fill="#fff1f2" />
              <ellipse cx="23" cy="19" rx="4.5" ry="2.2" transform="rotate(-22 23 19)" fill="#ffffff" fillOpacity="0.85" />
              <circle cx="25.5" cy="30.5" r="3.2" fill="#3b0722" />
              <circle cx="38.5" cy="30.5" r="3.2" fill="#3b0722" />
              <circle cx="24.5" cy="29.3" r="1.1" fill="#ffffff" />
              <circle cx="37.5" cy="29.3" r="1.1" fill="#ffffff" />
              <path d="M28.5 36.5 Q32 39.5 35.5 36.5" stroke="#4c0519" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <ellipse cx="20.5" cy="34.5" rx="2.8" ry="1.6" fill="#f43f5e" fillOpacity="0.55" />
              <ellipse cx="43.5" cy="34.5" rx="2.8" ry="1.6" fill="#f43f5e" fillOpacity="0.55" />
            </svg>
          </div>
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-[#10101c]" />
      </div>
    );
  }

  return (
    <div className="relative shrink-0">
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl p-[2px] bg-gradient-to-br from-violet-400 via-purple-500 to-teal-400 shadow-lg shadow-purple-500/30">
        <div className="w-full h-full rounded-[14px] bg-gradient-to-b from-[#1e1636] to-[#0d0a1a] flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 64 64" className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-[0_4px_6px_rgba(167,139,250,0.35)]">
            <defs>
              <radialGradient id="otherGhost3D" cx="35%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#ede9fe" />
                <stop offset="55%" stopColor="#c4b5fd" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </radialGradient>
            </defs>
            <path
              d="M32 10 C19 10, 12 20, 12 33 L12 51 C12 53, 14.5 54, 16 52.8 L21.5 48.5 L26.5 52.8 C27.5 53.6, 28.8 53.6, 29.8 52.8 L32 50.8 L34.2 52.8 C35.2 53.6, 36.5 53.6, 37.5 52.8 L42.5 48.5 L48 52.8 C49.5 54, 52 53, 52 51 L52 33 C52 20, 45 10, 32 10 Z"
              fill="url(#otherGhost3D)"
            />
            <ellipse cx="24" cy="18" rx="5" ry="2.5" transform="rotate(-22 24 18)" fill="#ffffff" fillOpacity="0.85" />
            <circle cx="25.5" cy="30" r="3.2" fill="#1e1b4b" />
            <circle cx="38.5" cy="30" r="3.2" fill="#1e1b4b" />
            <circle cx="24.5" cy="28.8" r="1.1" fill="#ffffff" />
            <circle cx="37.5" cy="28.8" r="1.1" fill="#ffffff" />
            <path d="M29 36.5 Q32 39 35 36.5" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <ellipse cx="21" cy="34.5" rx="2.5" ry="1.5" fill="#2dd4bf" fillOpacity="0.55" />
            <ellipse cx="43" cy="34.5" rx="2.5" ry="1.5" fill="#2dd4bf" fillOpacity="0.55" />
          </svg>
        </div>
      </div>
      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 border-2 border-[#10101c]" />
    </div>
  );
}

function InstagramMessageBubble({
  msg,
  isLatestMyMessage,
  isConnected,
  isMobilePickerOpen,
  onToggleMobilePicker,
  onTriggerReply,
  onReactMessage,
  renderMessageText
}) {
  const isMe = msg.isMine;
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const hasTriggeredHaptic = useRef(false);
  const lastTapTime = useRef(0);
  const singleTapTimer = useRef(null);

  const SWIPE_THRESHOLD = 52;

  useEffect(() => {
    return () => {
      if (singleTapTimer.current) clearTimeout(singleTapTimer.current);
    };
  }, []);

  const triggerHeartReaction = () => {
    if (!isConnected) return;
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 550);
    if (!msg.reactions?.includes("❤️")) {
      onReactMessage(msg.id, "❤️");
    }
  };

  const handleTouchStart = (e) => {
    if (!isConnected) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    hasTriggeredHaptic.current = false;
  };

  const handleTouchMove = (e) => {
    if (!isConnected || touchStartX.current === null) return;

    const deltaX = e.touches[0].clientX - touchStartX.current;
    const deltaY = Math.abs(e.touches[0].clientY - touchStartY.current);

    if (deltaY > 28 && Math.abs(deltaX) < 20) return;

    let clamped = 0;
    if (!isMe && deltaX > 0) {
      clamped = Math.min(deltaX, 76);
    } else if (isMe && deltaX < 0) {
      clamped = Math.max(deltaX, -76);
    } else if (isMe && deltaX > 0) {
      clamped = Math.min(deltaX, 76);
    }

    setSwipeOffset(clamped);

    if (Math.abs(clamped) >= SWIPE_THRESHOLD && !hasTriggeredHaptic.current) {
      hasTriggeredHaptic.current = true;
      if (navigator.vibrate) navigator.vibrate(15);
    }
  };

  const handleTouchEnd = (e) => {
    if (Math.abs(swipeOffset) >= SWIPE_THRESHOLD && isConnected) {
      onTriggerReply({
        id: msg.id,
        text: /^\|\|.+\|\|$/.test(msg.text) ? "🔒 Hidden spoiler" : msg.text
      });
    } else if (Math.abs(swipeOffset) < 6 && isConnected) {
      if (e.target.closest("button")) {
        setSwipeOffset(0);
        touchStartX.current = null;
        touchStartY.current = null;
        return;
      }

      const now = Date.now();
      if (now - lastTapTime.current < 260) {
        if (singleTapTimer.current) clearTimeout(singleTapTimer.current);
        onToggleMobilePicker(null);
        triggerHeartReaction();
      } else {
        singleTapTimer.current = setTimeout(() => {
          onToggleMobilePicker(isMobilePickerOpen ? null : msg.id);
        }, 230);
      }
      lastTapTime.current = now;
    }

    setSwipeOffset(0);
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleMobileEmojiSelect = (e, emoji) => {
    e.stopPropagation();
    onReactMessage(msg.id, emoji);
    onToggleMobilePicker(null);
  };

  const handleMobileReplySelect = (e) => {
    e.stopPropagation();
    onTriggerReply({
      id: msg.id,
      text: /^\|\|.+\|\|$/.test(msg.text) ? "🔒 Hidden spoiler" : msg.text
    });
    onToggleMobilePicker(null);
  };

  const hasReactions = msg.reactions && msg.reactions.length > 0;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`group flex flex-col relative select-none sm:select-text transition-all duration-300 ${
        isMe ? "items-end" : "items-start"
      } ${hasReactions ? "mb-3.5" : "mb-1"}`}
    >
      {Math.abs(swipeOffset) > 12 && (
        <div
          className={`absolute top-1/2 -translate-y-1/2 flex items-center justify-center w-7 h-7 rounded-full bg-accentPrimary/20 border border-accentPrimary/40 text-accentPrimary ${
            swipeOffset > 0 ? "left-1" : "right-1"
          }`}
          style={{
            opacity: Math.min(1, Math.abs(swipeOffset) / SWIPE_THRESHOLD),
            transform: `translateY(-50%) scale(${
              Math.abs(swipeOffset) >= SWIPE_THRESHOLD ? 1.15 : 0.85
            })`
          }}
        >
          <Reply className="w-3.5 h-3.5" />
        </div>
      )}

      <div
        style={{
          transform: `translateX(${swipeOffset}px)`,
          transition: swipeOffset === 0 ? "transform 0.2s ease-out" : "none"
        }}
        className={`flex items-center gap-2 max-w-[85%] sm:max-w-[70%] relative ${
          isMe ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <div
          onDoubleClick={triggerHeartReaction}
          className={`rounded-[22px] px-3.5 sm:px-4 py-2.5 text-sm relative shadow-lg transition-transform break-words ${
            msg.vanish
              ? isMe
                ? "bg-gradient-to-br from-purple-600/90 to-indigo-600/90 border border-dashed border-white/40 text-white rounded-br-md"
                : "bg-[#1a162e] border border-dashed border-accentPrimary/45 text-white rounded-bl-md"
              : isMe
              ? "bg-gradient-to-br from-accentPrimary via-purple-500 to-accentSecondary text-white rounded-br-md shadow-accentPrimary/15"
              : "bg-[#161626]/95 backdrop-blur-md border border-white/10 text-white rounded-bl-md"
          } ${isMobilePickerOpen ? "ring-2 ring-accentPrimary/60" : ""}`}
        >
          {msg.replyTo && (
            <div className="mb-1.5 px-2.5 py-1 rounded-xl bg-black/25 border-l-2 border-white/60 text-[11px] opacity-85 truncate max-w-[200px] sm:max-w-[220px]">
              {msg.replyTo.text}
            </div>
          )}

          {renderMessageText(msg)}

          {msg.vanish && (
            <span className="ml-2 inline-flex items-center gap-0.5 text-[10px] opacity-75 font-mono align-bottom">
              👻
            </span>
          )}

          {heartBurst && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl animate-ping">
              ❤️
            </span>
          )}

          {hasReactions && (
            <div
              className={`absolute -bottom-3 ${
                isMe ? "right-2" : "left-2"
              } z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1e1e32] border border-white/15 shadow-lg text-xs`}
            >
              {msg.reactions.map((emoji, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => isConnected && onReactMessage(msg.id, emoji)}
                  title="Tap to toggle reaction"
                  className="leading-none hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {isConnected && (
          <div className="hidden sm:flex opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-150 items-center gap-1 px-2 py-1 rounded-full bg-[#141422]/95 border border-white/10 shadow-xl shrink-0">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReactMessage(msg.id, emoji)}
                className="text-sm hover:scale-125 active:scale-95 transition-transform px-0.5 leading-none"
              >
                {emoji}
              </button>
            ))}
            <span className="w-[1px] h-3.5 bg-white/10 mx-0.5" />
            <button
              type="button"
              onClick={() =>
                onTriggerReply({
                  id: msg.id,
                  text: /^\|\|.+\|\|$/.test(msg.text) ? "🔒 Hidden spoiler" : msg.text
                })
              }
              title="Reply"
              className="p-0.5 text-textMuted hover:text-white transition-colors"
            >
              <Reply className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 3D Blinking Red (Delivered) / Green (Seen) Orb ONLY under your latest sent message */}
      {isMe && isLatestMyMessage && (
        <div className={hasReactions ? "mt-2.5" : "mt-0.5"}>
          <StatusOrb3D seen={Boolean(msg.seen)} />
        </div>
      )}

      {/* Mobile Single-Tap Emoji Reaction Bar (Opens BELOW the message bubble) */}
      {isConnected && isMobilePickerOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`sm:hidden ${
            hasReactions ? "mt-3.5" : "mt-1.5"
          } z-30 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#161628]/95 backdrop-blur-xl border border-accentPrimary/45 shadow-2xl shadow-black/70 ${
            isMe ? "self-end" : "self-start"
          }`}
        >
          {REACTION_EMOJIS.map((emoji) => {
            const active = msg.reactions?.includes(emoji);
            return (
              <button
                key={emoji}
                type="button"
                onClick={(e) => handleMobileEmojiSelect(e, emoji)}
                className={`text-base leading-none p-1 rounded-full transition-transform active:scale-125 ${
                  active ? "bg-accentPrimary/25 ring-1 ring-accentPrimary/60" : ""
                }`}
              >
                {emoji}
              </button>
            );
          })}
          <span className="w-[1px] h-4 bg-white/15 mx-0.5" />
          <button
            type="button"
            onClick={handleMobileReplySelect}
            title="Reply"
            className="p-1 text-textMuted hover:text-white active:scale-110 transition-transform"
          >
            <Reply className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatWindow({
  status,
  matchMode,
  isPrivateChat,
  partner,
  sharedInterests,
  messages,
  vanishMode,
  onToggleVanishMode,
  onScreenshotDetected,
  onSendMessage,
  onReactMessage,
  onNextStranger,
  onLeaveToHome,
  onBlockPartner,
  onFallbackRandom,
  partnerTyping,
  partnerTabHidden,
  systemNotice,
  endReason
}) {
  const [inputText, setInputText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [escConfirm, setEscConfirm] = useState(false);
  const [latencyMs, setLatencyMs] = useState(24);
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [activeMobileReactionMsgId, setActiveMobileReactionMsgId] = useState(null);

  const [showVanishInfo, setShowVanishInfo] = useState(false);
  const [hasSeenVanishInfo, setHasSeenVanishInfo] = useState(() => {
    return sessionStorage.getItem("ghostchat_vanish_explained") === "true";
  });

  const [fallbackSeconds, setFallbackSeconds] = useState(10);
  const [fallbackCanceled, setFallbackCanceled] = useState(false);

  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastIcebreakerRef = useRef("");
  const lastScreenshotRef = useRef(0);
  const mobileBlurTimestampRef = useRef(0);
  const mobileHiddenTimestampRef = useRef(0);

  let latestMyMessageId = null;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (!messages[i].isSystem && messages[i].isMine) {
      latestMyMessageId = messages[i].id;
      break;
    }
  }

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, partnerTyping, status, activeMobileReactionMsgId]);

  useEffect(() => {
    setEscConfirm(false);
    setReplyTo(null);
    setShowVanishInfo(false);
    setActiveMobileReactionMsgId(null);
    if (status === "searching") {
      setFallbackSeconds(10);
      setFallbackCanceled(false);
    }
  }, [status, partner?.id]);

  useEffect(() => {
    if (status !== "searching" || matchMode !== "interest" || fallbackCanceled) {
      return;
    }

    const interval = setInterval(() => {
      setFallbackSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onFallbackRandom();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, matchMode, fallbackCanceled, onFallbackRandom]);

  useEffect(() => {
    const measurePing = () => {
      socket.emit("latency_ping", Date.now());
    };
    measurePing();
    const interval = setInterval(measurePing, 5000);

    const handlePong = (sentTs) => {
      const rtt = Math.max(8, Date.now() - sentTs);
      setLatencyMs(rtt);
    };

    socket.on("latency_pong", handlePong);
    return () => {
      clearInterval(interval);
      socket.off("latency_pong", handlePong);
    };
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (status !== "connected") return;
      socket.emit("tab_visibility", !document.hidden);

      // Mobile screenshot overlay / gesture flash detection
      const isTouchDevice =
        "ontouchstart" in window || navigator.maxTouchPoints > 0;
      if (isTouchDevice) {
        if (document.hidden) {
          mobileHiddenTimestampRef.current = Date.now();
        } else if (mobileHiddenTimestampRef.current > 0) {
          const flashDuration = Date.now() - mobileHiddenTimestampRef.current;
          mobileHiddenTimestampRef.current = 0;
          if (flashDuration > 30 && flashDuration < 1400) {
            const now = Date.now();
            if (now - lastScreenshotRef.current > 2500) {
              lastScreenshotRef.current = now;
              onScreenshotDetected();
            }
          }
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [status, onScreenshotDetected]);

  // Desktop + Mobile Screenshot Detection
  useEffect(() => {
    const triggerScreenshotAlert = () => {
      const now = Date.now();
      if (now - lastScreenshotRef.current > 2500) {
        lastScreenshotRef.current = now;
        onScreenshotDetected();
      }
    };

    const handleKeyUp = (e) => {
      if (status !== "connected") return;
      if (
        e.key === "PrintScreen" ||
        e.key === "Snapshot" ||
        e.keyCode === 44
      ) {
        triggerScreenshotAlert();
      }
    };

    const handleWindowBlur = () => {
      if (status !== "connected") return;
      mobileBlurTimestampRef.current = Date.now();
    };

    const handleWindowFocus = () => {
      if (status !== "connected") return;
      const elapsed = Date.now() - mobileBlurTimestampRef.current;
      const isTouchDevice =
        "ontouchstart" in window || navigator.maxTouchPoints > 0;
      if (
        isTouchDevice &&
        mobileBlurTimestampRef.current > 0 &&
        elapsed > 30 &&
        elapsed < 3500
      ) {
        triggerScreenshotAlert();
      }
      mobileBlurTimestampRef.current = 0;
    };

    const handleKeyDown = (e) => {
      if (
        status === "connected" &&
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        ["s", "S", "3", "4", "5"].includes(e.key)
      ) {
        triggerScreenshotAlert();
      }

      if (e.key === "Escape") {
        if (showVanishInfo) {
          setShowVanishInfo(false);
          return;
        }
        if (replyTo) {
          setReplyTo(null);
          return;
        }
        if (status === "ended") {
          onNextStranger();
          return;
        }
        if (escConfirm) {
          setEscConfirm(false);
          onNextStranger();
        } else {
          setEscConfirm(true);
          setTimeout(() => setEscConfirm(false), 3000);
        }
      }
    };

    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    return () => {
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [escConfirm, replyTo, status, showVanishInfo, onNextStranger, onScreenshotDetected]);

  const handleManualScreenshotTrigger = () => {
    if (status !== "connected") return;
    const now = Date.now();
    if (now - lastScreenshotRef.current > 2500) {
      lastScreenshotRef.current = now;
      onScreenshotDetected();
    }
  };

  const handleVanishButtonClick = () => {
    if (status !== "connected") return;

    if (!vanishMode && !hasSeenVanishInfo) {
      setShowVanishInfo(true);
      return;
    }

    onToggleVanishMode(!vanishMode);
  };

  const confirmAndEnableVanish = () => {
    sessionStorage.setItem("ghostchat_vanish_explained", "true");
    setHasSeenVanishInfo(true);
    setShowVanishInfo(false);
    onToggleVanishMode(true);
  };

  const handleTriggerReply = (targetMsg) => {
    setReplyTo(targetMsg);
    inputRef.current?.focus();
  };

  const handleTypingChange = (e) => {
    setInputText(e.target.value);
    if (status !== "connected") return;

    socket.emit("typing", true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing", false);
    }, 1200);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || status !== "connected") return;

    onSendMessage(trimmed, replyTo);
    setInputText("");
    setReplyTo(null);
    setActiveMobileReactionMsgId(null);
    socket.emit("typing", false);
  };

  const handleIcebreaker = () => {
    const prompt = getRandomIcebreaker(lastIcebreakerRef.current);
    lastIcebreakerRef.current = prompt;
    setInputText(prompt);
    inputRef.current?.focus();
  };

  const renderMessageText = (msg) => {
    const spoilerMatch = msg.text.match(/^\|\|(.+)\|\|$/);
    if (spoilerMatch) {
      const isRevealed = revealedSpoilers[msg.id];
      return (
        <button
          type="button"
          onClick={() =>
            setRevealedSpoilers((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
          }
          className={`text-left rounded-lg px-2 py-0.5 transition-all ${
            isRevealed
              ? "bg-white/10 text-inherit"
              : "bg-white/20 text-transparent blur-sm select-none hover:bg-white/25"
          }`}
          title={isRevealed ? "Click to hide" : "Click to reveal spoiler"}
        >
          {spoilerMatch[1]}
        </button>
      );
    }
    return <span className="whitespace-pre-wrap break-words">{msg.text}</span>;
  };

  return (
    <div
      className={`glass-panel rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col flex-1 h-full w-full shadow-2xl transition-all ${
        vanishMode ? "ring-1 ring-accentPrimary/60" : ""
      }`}
    >
      {/* TOP BAR (Mobile-Compact & z-30) */}
      <div className="px-2.5 sm:px-4 py-2.5 sm:py-3 bg-[#0e0e1a]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 relative z-30">
        {partner ? (
          <div className="flex items-center gap-2 sm:gap-3.5 min-w-0 flex-1">
            <CuteGhostAvatar gender={partner.gender} />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono font-bold text-xs sm:text-base text-white truncate max-w-[105px] sm:max-w-[200px]">
                  {partner.username}
                </span>

                <span
                  className={`text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full border shrink-0 ${
                    partner.gender === "Female"
                      ? "bg-pink-500/15 border-pink-500/35 text-pink-300"
                      : partner.gender === "Male"
                      ? "bg-sky-500/15 border-sky-500/35 text-sky-300"
                      : "bg-purple-500/15 border-purple-500/35 text-purple-300"
                  }`}
                >
                  {partner.gender}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-textMuted mt-0.5 truncate">
                <span className="inline-flex items-center gap-1 shrink-0">
                  <PartnerFlag country={partner.country} />
                  <span className="truncate max-w-[68px] sm:max-w-none">{partner.country?.name}</span>
                </span>

                <span className="inline-flex items-center gap-0.5 text-emerald-400 font-mono shrink-0">
                  <Wifi className="w-3 h-3" />
                  {latencyMs}ms
                </span>

                {partnerTabHidden && status === "connected" && (
                  <span className="inline-flex items-center gap-1 text-amber-400 animate-pulse truncate">
                    <EyeOff className="w-3 h-3 shrink-0" />
                    <span className="sm:hidden">Away</span>
                    <span className="hidden sm:inline">
                      {isPrivateChat ? "Friend switched tabs..." : "Stranger switched tabs..."}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-textMuted min-w-0">
            <Loader2 className="w-4 h-4 animate-spin text-accentPrimary shrink-0" />
            <span className="truncate">Scanning the void for a ghost...</span>
          </div>
        )}

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {partner && status === "connected" && (
            <>
              <button
                type="button"
                onClick={handleManualScreenshotTrigger}
                title="Send Screenshot Taken Alert"
                className="p-1.5 sm:p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-textMuted hover:text-rose-300 transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleVanishButtonClick}
                title={
                  vanishMode
                    ? "Vanish Mode ON (Click to turn off)"
                    : "Turn on Vanish Mode (Keeps only last 3 seen messages)"
                }
                className={`flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-2 rounded-xl border text-xs font-semibold transition-all ${
                  vanishMode
                    ? "bg-accentPrimary/25 border-accentPrimary text-white shadow-md shadow-accentPrimary/25"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-textMuted hover:text-white"
                }`}
              >
                <Ghost className={`w-4 h-4 ${vanishMode ? "text-accentPrimary animate-bounce" : ""}`} />
                <span className="hidden sm:inline">{vanishMode ? "Vanish ON" : "Vanish"}</span>
              </button>
            </>
          )}

          {partner && !isPrivateChat && (
            <button
              type="button"
              onClick={onBlockPartner}
              title="Block & Report Stranger (won't match again)"
              className="p-1.5 sm:p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 transition-colors"
            >
              <Ban className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onLeaveToHome}
            title="Exit chat and return to setup"
            className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-textMuted hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>

        {/* First-Tap Vanish Mode Explanation Popover (Mobile-fitted & z-50) */}
        {showVanishInfo && (
          <div className="absolute right-2.5 left-2.5 sm:left-auto sm:right-4 top-14 sm:top-16 z-50 sm:w-80 rounded-2xl bg-[#121222] border border-accentPrimary/60 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Ghost className="w-4 h-4 text-accentPrimary" />
                <span>Smart Vanish Mode</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVanishInfo(false)}
                className="text-textMuted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3.5">
              Only the <strong className="text-white">latest 3 seen messages</strong> stay visible on screen—as your chat moves forward, older seen messages automatically vanish from behind. Both users are notified when Vanish Mode is turned on or off.
            </p>
            <button
              type="button"
              onClick={confirmAndEnableVanish}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-xs font-bold shadow-lg shadow-accentPrimary/25 hover:opacity-95 transition-opacity"
            >
              Turn On Vanish Mode
            </button>
          </div>
        )}
      </div>

      {/* INTERNAL SCROLLABLE CHAT BODY */}
      <div
        ref={chatContainerRef}
        onClick={() => setActiveMobileReactionMsgId(null)}
        style={{
          backgroundImage: vanishMode
            ? `
              radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.16) 0%, transparent 65%),
              radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)
            `
            : `
              radial-gradient(circle at 18% 22%, rgba(139, 92, 246, 0.11) 0%, transparent 45%),
              radial-gradient(circle at 82% 78%, rgba(6, 182, 212, 0.10) 0%, transparent 45%),
              radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)
            `,
          backgroundSize: vanishMode
            ? "100% 100%, 20px 20px"
            : "100% 100%, 100% 100%, 24px 24px"
        }}
        className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 space-y-2.5 scroll-smooth bg-[#080810] transition-colors relative z-10"
      >
        {status === "searching" && (
          <div className="h-full flex flex-col items-center justify-center text-center px-3">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-accentPrimary/15 border border-accentPrimary/35 flex items-center justify-center mb-4 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accentPrimary opacity-20" />
              <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 text-accentPrimary animate-spin" />
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white">
              {matchMode === "interest"
                ? "Looking for someone with your interests..."
                : "Connecting to a random stranger..."}
            </h3>
            <p className="text-xs text-textMuted mt-1 max-w-sm">
              Your identity is temporary and zero messages are ever saved.
            </p>

            {matchMode === "interest" && !fallbackCanceled && (
              <div className="mt-6 w-full max-w-xs bg-[#10101c]/90 backdrop-blur-md border border-white/10 rounded-2xl p-3.5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-textMuted">
                    Expanding to random ghosts in{" "}
                    <strong className="text-accentPrimary font-mono">{fallbackSeconds}s</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFallbackCanceled(true)}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accentPrimary to-accentSecondary transition-all duration-1000"
                    style={{ width: `${((10 - fallbackSeconds) / 10) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {(status === "connected" || status === "ended") && (
          <>
            <div className="text-center my-2">
              <span className="inline-flex items-center flex-wrap justify-center gap-1.5 px-3 py-1 rounded-full bg-[#121220]/90 backdrop-blur-md border border-white/10 text-[11px] sm:text-xs text-textMuted shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-accentPrimary shrink-0" />
                <span>Connected with</span>
                <strong className="text-white">{partner?.username}</strong>
                <PartnerFlag country={partner?.country} />
                <span>{partner?.country?.name}</span>
              </span>

              {sharedInterests?.length > 0 && (
                <div className="mt-1.5">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-accentPrimary/15 border border-accentPrimary/30 text-[11px] text-accentPrimary">
                    {isPrivateChat ? (
                      <strong>🔒 Private Friend Invite Room</strong>
                    ) : (
                      <>
                        You both like:{" "}
                        <strong>{sharedInterests.map((i) => `#${i}`).join(", ")}</strong>
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>

            {systemNotice && (
              <div className="flex items-center justify-center gap-1.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl py-2 px-3">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{systemNotice}</span>
              </div>
            )}

            {messages.map((msg) => {
              if (msg.isSystem) {
                const isAlert = msg.variant === "alert";
                return (
                  <div key={msg.id} className="text-center my-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                        isAlert
                          ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                          : "bg-accentPrimary/15 border-accentPrimary/35 text-purple-200"
                      }`}
                    >
                      {isAlert && <Camera className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                      <span>{msg.text}</span>
                    </span>
                  </div>
                );
              }

              return (
                <InstagramMessageBubble
                  key={msg.id}
                  msg={msg}
                  isLatestMyMessage={msg.id === latestMyMessageId}
                  isConnected={status === "connected"}
                  isMobilePickerOpen={activeMobileReactionMsgId === msg.id}
                  onToggleMobilePicker={setActiveMobileReactionMsgId}
                  onTriggerReply={handleTriggerReply}
                  onReactMessage={onReactMessage}
                  renderMessageText={renderMessageText}
                />
              );
            })}

            {partnerTyping && status === "connected" && (
              <div className="flex items-center gap-2 text-xs text-textMuted pl-1">
                <span className="inline-flex gap-1 bg-[#141424] border border-white/10 px-3 py-2 rounded-2xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-accentPrimary animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accentPrimary animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accentPrimary animate-bounce [animation-delay:300ms]" />
                </span>
                <span>{partner?.username} is typing...</span>
              </div>
            )}

            {status === "ended" && (
              <div className="my-4 p-4 rounded-2xl bg-[#10101c]/95 backdrop-blur-md border border-white/10 text-center space-y-3">
                <p className="text-xs sm:text-sm font-medium text-textMuted">
                  {endReason || "Disconnected."} Chat history has been wiped.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {isPrivateChat ? (
                    <button
                      type="button"
                      onClick={onLeaveToHome}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-sm font-semibold shadow-lg shadow-accentPrimary/20 hover:opacity-95 transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Back to Home
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onNextStranger}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-sm font-semibold shadow-lg shadow-accentPrimary/20 hover:opacity-95 transition-all"
                    >
                      <SkipForward className="w-4 h-4" />
                      Find New Stranger
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* REPLY PREVIEW BAR */}
      {replyTo && status === "connected" && (
        <div className="px-3 sm:px-4 py-2 bg-[#10101c] border-t border-white/10 flex items-center justify-between text-xs shrink-0 z-20">
          <div className="truncate text-textMuted min-w-0">
            Replying to: <span className="text-white font-medium">{replyTo.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            className="text-textMuted hover:text-white ml-2 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* BOTTOM INPUT & SKIP BAR */}
      <form
        onSubmit={handleSend}
        autoComplete="off"
        className="p-2 sm:p-3 bg-[#0e0e1a]/95 backdrop-blur-xl border-t border-white/10 flex items-center gap-1.5 sm:gap-2 shrink-0 z-20"
      >
        {!isPrivateChat && (
          <button
            type="button"
            onClick={() => {
              if (status === "ended" || status === "searching" || escConfirm) {
                setEscConfirm(false);
                onNextStranger();
              } else {
                setEscConfirm(true);
                setTimeout(() => setEscConfirm(false), 3000);
              }
            }}
            title="Press Esc twice to skip quickly"
            className={`px-2.5 sm:px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all shrink-0 flex items-center gap-1 ${
              escConfirm
                ? "bg-amber-500/20 border-amber-500 text-amber-300"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
            }`}
          >
            <SkipForward className="w-4 h-4 text-accentPrimary" />
            <span>{escConfirm ? "Sure?" : "Next"}</span>
          </button>
        )}

        <button
          type="button"
          disabled={status !== "connected"}
          onClick={handleIcebreaker}
          title="Generate a fun icebreaker question"
          className="p-2 sm:p-2.5 rounded-xl bg-accentPrimary/15 hover:bg-accentPrimary/25 border border-accentPrimary/30 text-accentPrimary disabled:opacity-40 transition-colors shrink-0"
        >
          <Zap className="w-4 h-4" />
        </button>

        <input
          ref={inputRef}
          type="text"
          name="ghost_chat_msg_input"
          autoComplete="off"
          disabled={status !== "connected"}
          value={inputText}
          onChange={handleTypingChange}
          placeholder={
            status === "connected"
              ? vanishMode
                ? "👻 Vanish mode..."
                : "Type a message..."
              : "Waiting..."
          }
          className={`flex-1 min-w-0 bg-[#0a0a14] border rounded-xl px-3 sm:px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none disabled:opacity-50 transition-colors ${
            vanishMode
              ? "border-accentPrimary/60 focus:border-accentPrimary"
              : "border-white/10 focus:border-accentPrimary"
          }`}
        />

        <button
          type="submit"
          disabled={status !== "connected" || !inputText.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white disabled:opacity-40 hover:opacity-95 transition-all shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}