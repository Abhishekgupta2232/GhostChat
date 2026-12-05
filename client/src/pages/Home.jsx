import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Zap,
  Globe,
  Lock,
  ChevronDown,
  HelpCircle,
  Sparkles,
  Video,
  ArrowUpRight,
  Clock,
  Ghost,
  Camera,
  MessageCircleHeart,
  UserPlus,
  Copy,
  Check,
  QrCode,
  Play,
  X,
  Share2,
  Loader2,
  ShieldCheck,
  EyeOff,
  CheckCircle2
} from "lucide-react";
import SetupCard from "../components/SetupCard";
import ConsentModal from "../components/ConsentModal";
import ChatWindow from "../components/ChatWindow";
import AdSlot from "../components/AdSlot";
import { detectUserCountry } from "../data/countries";
import { socket } from "../utils/socket";
import { trackEvent } from "../utils/analytics";

const FAQ_ITEMS = [
  {
    q: "How does 'Invite a Friend' private room work?",
    a: "Click 'Create Invite Link' on the home page to generate a disposable private room code. Share the link or QR code with your friend—as soon as they open it, they join your waiting lobby with a random username, and a live 'Start Chat Now' button lights up on your screen."
  },
  {
    q: "How does GhostChat protect my privacy without an account?",
    a: "GhostChat operates on a strict zero-database, RAM-only architecture. We never ask for your email, phone number, or password. Your temporary ghost username, country badge, and chat messages exist only in volatile server memory during your active session and are permanently wiped the moment you click Next or close the tab."
  },
  {
    q: "How does Vanish Mode work in GhostChat?",
    a: "When either user turns on Vanish Mode, both sides are notified immediately. The latest 3 seen messages stay visible so you never lose conversation context—and as new messages are sent and seen, older messages automatically vanish one by one from behind. Turning Vanish Mode off wipes all remaining vanish messages immediately."
  },
  {
    q: "How does 'Match by Interests' work if nobody has the same tag?",
    a: "When you add comma-separated tags (like Music, Coding, Anime, or Cricket) and choose Match by Interests, our engine searches for active strangers sharing at least one tag. If no exact match appears within 10 seconds, a smart fallback bar smoothly expands your search to random online ghosts—or you can cancel anytime to keep waiting."
  },
  {
    q: "Is GhostChat free to use on both mobile and desktop browsers?",
    a: "Yes, GhostChat is 100% free and works directly in your mobile or desktop browser without installing an app or registering an account. You can switch dark themes, use swipe-to-reply on mobile, and disconnect or block any user in a single tap."
  },
  {
    q: "How do I stay safe while chatting with strangers online?",
    a: "Never share your real full name, home address, phone number, passwords, or financial details with strangers. If someone behaves inappropriately or shares unwanted links, use the built-in Skip/Next or Block & Report buttons immediately."
  },
  {
    q: "When will GhostChat Video Chat launch?",
    a: "GhostChat Video Chat (Phase 2) is currently under active development. We are building a peer-to-peer WebRTC video mode with zero server recording and built-in privacy controls so you can enjoy face-to-face stranger chats soon."
  }
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Claim a Disposable Handle",
    desc: "Start with an instant auto-generated ghost alias or customize it with optional interest tags and a country badge—no signup or email needed."
  },
  {
    step: "02",
    title: "Match Globally or Invite a Friend",
    desc: "Pair in real time with a random stranger sharing your hobbies, or generate a private room link and QR code for a direct 1-on-1 chat."
  },
  {
    step: "03",
    title: "Chat & Vanish Without a Trace",
    desc: "Use typing indicators, seen status, reactions, and Smart Vanish Mode. Once you disconnect or refresh, the session is erased from RAM."
  }
];

const FEATURE_CARDS = [
  {
    icon: <UserPlus className="w-5 h-5 text-cyan-400" />,
    iconBg: "bg-cyan-500/15 border-cyan-500/30",
    hoverBorder: "hover:border-cyan-500/45",
    badge: "Private Link & QR",
    title: "Invite a Friend",
    desc: "Generate a one-time invite link or QR code—see live when your friend joins and launch a private ephemeral chat in one tap."
  },
  {
    icon: <Ghost className="w-5 h-5 text-accentPrimary" />,
    iconBg: "bg-accentPrimary/15 border-accentPrimary/30",
    hoverBorder: "hover:border-accentPrimary/45",
    badge: "Instagram / Snap Style",
    title: "Smart Vanish Mode",
    desc: "Keep only the latest 3 seen messages on screen—as your chat moves forward, older messages automatically vanish from behind."
  },
  {
    icon: <Camera className="w-5 h-5 text-rose-400" />,
    iconBg: "bg-rose-500/15 border-rose-500/30",
    hoverBorder: "hover:border-rose-500/45",
    badge: "Live Alert",
    title: "Screenshot Detection",
    desc: "Instant inline alert notifies both users immediately if anyone captures a screenshot during an active conversation."
  },
  {
    icon: <Globe className="w-5 h-5 text-emerald-400" />,
    iconBg: "bg-emerald-500/15 border-emerald-500/30",
    hoverBorder: "hover:border-emerald-500/45",
    badge: "Smart Queue",
    title: "Interest & Random Match",
    desc: "Add comma-separated hobby tags to pair with like-minded strangers worldwide, backed by a 10-second auto-fallback timer."
  },
  {
    icon: <MessageCircleHeart className="w-5 h-5 text-pink-400" />,
    iconBg: "bg-pink-500/15 border-pink-500/30",
    hoverBorder: "hover:border-pink-500/45",
    badge: "Rich Chat UI",
    title: "Swipe Reply, Reactions & Spoilers",
    desc: "Swipe to reply on mobile, double-tap for ❤️ reactions, hide secrets with ||spoiler|| tags, and break the ice in one tap."
  },
  {
    icon: <Lock className="w-5 h-5 text-amber-400" />,
    iconBg: "bg-amber-500/15 border-amber-500/30",
    hoverBorder: "hover:border-amber-500/45",
    badge: "100% Ephemeral",
    title: "Zero-Database RAM Engine",
    desc: "No accounts, no message history, and built-in anti-spam Link Guard with 1-click Block & Skip for total peace of mind."
  }
];

export default function Home({ onChatStateChange }) {
  const [view, setView] = useState("setup");
  const [showConsent, setShowConsent] = useState(false);
  const [pendingAction, setPendingAction] = useState("random");
  const [hasConsented, setHasConsented] = useState(() => {
    return sessionStorage.getItem("ghostchat_consented") === "true";
  });

  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Identity state
  const [username, setUsername] = useState("SilentGhost_42");
  const [gender, setGender] = useState("Male");
  const [country, setCountry] = useState(() => detectUserCountry());
  const [interests, setInterests] = useState([]);
  const [matchMode, setMatchMode] = useState("random");

  // Invite a Friend State (Host & Guest)
  const [inviteCode, setInviteCode] = useState("");
  const [waitingGuest, setWaitingGuest] = useState(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [showQrBox, setShowQrBox] = useState(false);
  const [incomingRoomCode, setIncomingRoomCode] = useState("");
  const [guestLobbyInfo, setGuestLobbyInfo] = useState(null);
  const [inviteError, setInviteError] = useState("");
  const [isPrivateChat, setIsPrivateChat] = useState(false);

  // Ephemeral chat state
  const [chatStatus, setChatStatus] = useState("searching");
  const [partner, setPartner] = useState(null);
  const [sharedInterests, setSharedInterests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [partnerTabHidden, setPartnerTabHidden] = useState(false);
  const [systemNotice, setSystemNotice] = useState("");
  const [endReason, setEndReason] = useState("");
  const [vanishMode, setVanishMode] = useState(false);

  const activeRoomIdRef = useRef(null);
  const sessionTokenRef = useRef(null);

  const [blockedIds, setBlockedIds] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("ghostchat_blocked") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    onChatStateChange?.(view === "chat");
    return () => onChatStateChange?.(false);
  }, [view, onChatStateChange]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedTag = params.get("interest");
    const roomParam = params.get("room");

    if (sharedTag) {
      setInterests([sharedTag.slice(0, 22)]);
      setMatchMode("interest");
    }

    if (roomParam) {
      setIncomingRoomCode(roomParam.trim().toUpperCase());
    }
  }, []);

  const pushSystemEvent = useCallback((text, variant = "info") => {
    setMessages((prev) => [
      ...prev,
      {
        id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        isSystem: true,
        variant,
        text
      }
    ]);
  }, []);

  const applyRollingVanishCleanup = useCallback((msgList) => {
    const MAX_VISIBLE_VANISH = 3;
    const seenVanishMessages = msgList.filter(
      (m) => !m.isSystem && m.vanish && m.seen
    );

    if (seenVanishMessages.length <= MAX_VISIBLE_VANISH) {
      return msgList;
    }

    const overflowCount = seenVanishMessages.length - MAX_VISIBLE_VANISH;
    const idsToDrop = new Set(
      seenVanishMessages.slice(0, overflowCount).map((m) => m.id)
    );

    return msgList.filter((m) => !idsToDrop.has(m.id));
  }, []);

  useEffect(() => {
    const syncStateOnReturn = () => {
      if (document.hidden) return;
      if (!socket.connected) {
        socket.connect();
      }
      if (
        chatStatus === "connected" &&
        activeRoomIdRef.current &&
        sessionTokenRef.current
      ) {
        socket.emit("rebind_session", {
          sessionToken: sessionTokenRef.current,
          roomId: activeRoomIdRef.current
        });
      } else if (inviteCode) {
        socket.emit("rebind_invite_room", {
          code: inviteCode,
          role: "host",
          profile: { username, gender, country }
        });
      } else if (guestLobbyInfo?.code) {
        socket.emit("rebind_invite_room", {
          code: guestLobbyInfo.code,
          role: "guest"
        });
      }
    };

    const handleSocketConnect = () => {
      if (
        chatStatus === "connected" &&
        activeRoomIdRef.current &&
        sessionTokenRef.current
      ) {
        socket.emit("rebind_session", {
          sessionToken: sessionTokenRef.current,
          roomId: activeRoomIdRef.current
        });
      } else if (inviteCode) {
        socket.emit("rebind_invite_room", {
          code: inviteCode,
          role: "host",
          profile: { username, gender, country }
        });
      } else if (guestLobbyInfo?.code) {
        socket.emit("rebind_invite_room", {
          code: guestLobbyInfo.code,
          role: "guest"
        });
      }
    };

    document.addEventListener("visibilitychange", syncStateOnReturn);
    window.addEventListener("focus", syncStateOnReturn);
    socket.on("connect", handleSocketConnect);

    return () => {
      document.removeEventListener("visibilitychange", syncStateOnReturn);
      window.removeEventListener("focus", syncStateOnReturn);
      socket.off("connect", handleSocketConnect);
    };
  }, [chatStatus, inviteCode, guestLobbyInfo, username, gender, country]);

  useEffect(() => {
    if (chatStatus !== "connected") return;

    const acknowledgeIncoming = () => {
      if (document.hidden || !document.hasFocus()) return;

      const unseenIncoming = messages
        .filter((m) => !m.isSystem && !m.isMine && !m.seen)
        .map((m) => m.id);

      if (unseenIncoming.length > 0) {
        socket.emit("mark_seen", {
          messageIds: unseenIncoming,
          sessionToken: sessionTokenRef.current,
          roomId: activeRoomIdRef.current
        });
        setMessages((prev) => {
          const updated = prev.map((m) =>
            unseenIncoming.includes(m.id) ? { ...m, seen: true } : m
          );
          return applyRollingVanishCleanup(updated);
        });
      }
    };

    acknowledgeIncoming();
    window.addEventListener("focus", acknowledgeIncoming);
    document.addEventListener("visibilitychange", acknowledgeIncoming);

    return () => {
      window.removeEventListener("focus", acknowledgeIncoming);
      document.removeEventListener("visibilitychange", acknowledgeIncoming);
    };
  }, [messages, chatStatus, applyRollingVanishCleanup]);

  useEffect(() => {
    const onAssignedUsername = (newName) => {
      setUsername(newName);
    };

    const onInviteRoomCreated = ({ code }) => {
      setInviteCode(code);
      setWaitingGuest(null);
      setInviteError("");
      trackEvent("invite_created", { country: country?.code || "UN" });
    };

    const onInviteRoomRebound = ({ guest }) => {
      setWaitingGuest(guest || null);
    };

    const onInviteGuestJoined = ({ guest }) => {
      setWaitingGuest(guest);
      setInviteError("");
    };

    const onInviteGuestLeft = () => {
      setWaitingGuest(null);
    };

    const onInviteWaitingForHost = ({ code, hostUsername }) => {
      setGuestLobbyInfo({ code, hostUsername });
      setInviteError("");
    };

    const onInviteRoomClosed = ({ reason }) => {
      setInviteCode("");
      setWaitingGuest(null);
      setGuestLobbyInfo(null);
      setIncomingRoomCode("");
      setInviteError(reason || "Invite room was closed.");
      window.history.replaceState({}, "", window.location.pathname);
    };

    const onInviteError = (errMsg) => {
      setInviteError(errMsg);
      setGuestLobbyInfo(null);
    };

    const onSearching = () => {
      activeRoomIdRef.current = null;
      sessionTokenRef.current = null;
      setChatStatus("searching");
      setIsPrivateChat(false);
      setPartner(null);
      setSharedInterests([]);
      setMessages([]);
      setPartnerTyping(false);
      setPartnerTabHidden(false);
      setSystemNotice("");
      setEndReason("");
      setVanishMode(false);
    };

    const onMatchFound = (data) => {
      window.scrollTo({ top: 0, behavior: "instant" });
      activeRoomIdRef.current = data.roomId || null;
      sessionTokenRef.current = data.sessionToken || null;
      setView("chat");
      setPartner(data.partner);
      setIsPrivateChat(Boolean(data.isPrivateInvite));
      setSharedInterests(data.sharedInterests || []);
      setMessages([]);
      setPartnerTyping(false);
      setPartnerTabHidden(false);
      setSystemNotice("");
      setEndReason("");
      setVanishMode(false);
      setInviteCode("");
      setWaitingGuest(null);
      setGuestLobbyInfo(null);
      setIncomingRoomCode("");
      if (window.location.search.includes("room=")) {
        window.history.replaceState({}, "", window.location.pathname);
      }
      setChatStatus("connected");

      trackEvent("match_connected", {
        chat_type: data.isPrivateInvite ? "private_invite" : matchMode,
        has_shared_interests: Boolean(data.sharedInterests?.length)
      });
    };

    const onReceiveMessage = (packet) => {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.isMine && !m.seen ? { ...m, seen: true } : m
        );
        return applyRollingVanishCleanup([
          ...updated,
          { ...packet, isMine: false, reactions: [], seen: false }
        ]);
      });
      setPartnerTyping(false);
    };

    const onMessageSent = (packet) => {
      setMessages((prev) => [
        ...prev,
        { ...packet, isMine: true, reactions: [], seen: false }
      ]);
    };

    const onMessagesSeen = (seenIds) => {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          seenIds.includes(m.id) ? { ...m, seen: true } : m
        );
        return applyRollingVanishCleanup(updated);
      });
    };

    const onVanishModeChanged = (enabled) => {
      setVanishMode(enabled);
      if (!enabled) {
        setMessages((prev) => prev.filter((m) => !m.vanish));
      }
      pushSystemEvent(
        enabled
          ? "👻 Stranger turned on Vanish Mode — Only last 3 seen messages stay visible"
          : "👻 Stranger turned off Vanish Mode",
        "vanish"
      );
    };

    const onPartnerScreenshot = () => {
      pushSystemEvent("📸 Stranger took a screenshot of the chat!", "alert");
    };

    const onMessageReacted = ({ messageId, emoji }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, reactions: [...new Set([...(m.reactions || []), emoji])] }
            : m
        )
      );
    };

    const onPartnerTyping = (isTyping) => {
      setPartnerTyping(isTyping);
    };

    const onPartnerTabVisibility = (isVisible) => {
      setPartnerTabHidden(!isVisible);
    };

    const onSystemWarning = (msg) => {
      setSystemNotice(msg);
      setTimeout(() => setSystemNotice(""), 4000);
    };

    const onPartnerDisconnected = ({ reason }) => {
      activeRoomIdRef.current = null;
      sessionTokenRef.current = null;
      setChatStatus("ended");
      setPartnerTyping(false);
      setEndReason(reason || "Stranger disconnected.");
    };

    socket.on("assigned_username", onAssignedUsername);
    socket.on("invite_room_created", onInviteRoomCreated);
    socket.on("invite_room_rebound", onInviteRoomRebound);
    socket.on("invite_guest_joined", onInviteGuestJoined);
    socket.on("invite_guest_left", onInviteGuestLeft);
    socket.on("invite_waiting_for_host", onInviteWaitingForHost);
    socket.on("invite_room_closed", onInviteRoomClosed);
    socket.on("invite_error", onInviteError);
    socket.on("searching", onSearching);
    socket.on("match_found", onMatchFound);
    socket.on("receive_message", onReceiveMessage);
    socket.on("message_sent", onMessageSent);
    socket.on("messages_seen", onMessagesSeen);
    socket.on("vanish_mode_changed", onVanishModeChanged);
    socket.on("partner_screenshot", onPartnerScreenshot);
    socket.on("message_reacted", onMessageReacted);
    socket.on("partner_typing", onPartnerTyping);
    socket.on("partner_tab_visibility", onPartnerTabVisibility);
    socket.on("system_warning", onSystemWarning);
    socket.on("partner_disconnected", onPartnerDisconnected);

    return () => {
      socket.off("assigned_username", onAssignedUsername);
      socket.off("invite_room_created", onInviteRoomCreated);
      socket.off("invite_room_rebound", onInviteRoomRebound);
      socket.off("invite_guest_joined", onInviteGuestJoined);
      socket.off("invite_guest_left", onInviteGuestLeft);
      socket.off("invite_waiting_for_host", onInviteWaitingForHost);
      socket.off("invite_room_closed", onInviteRoomClosed);
      socket.off("invite_error", onInviteError);
      socket.off("searching", onSearching);
      socket.off("match_found", onMatchFound);
      socket.off("receive_message", onReceiveMessage);
      socket.off("message_sent", onMessageSent);
      socket.off("messages_seen", onMessagesSeen);
      socket.off("vanish_mode_changed", onVanishModeChanged);
      socket.off("partner_screenshot", onPartnerScreenshot);
      socket.off("message_reacted", onMessageReacted);
      socket.off("partner_typing", onPartnerTyping);
      socket.off("partner_tab_visibility", onPartnerTabVisibility);
      socket.off("system_warning", onSystemWarning);
      socket.off("partner_disconnected", onPartnerDisconnected);
    };
  }, [pushSystemEvent, applyRollingVanishCleanup, country, matchMode]);

  const beginMatchmaking = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    activeRoomIdRef.current = null;
    sessionTokenRef.current = null;
    setView("chat");
    setChatStatus("searching");
    setIsPrivateChat(false);
    setPartner(null);
    setMessages([]);
    setSystemNotice("");
    setVanishMode(false);

    trackEvent("chat_started", {
      match_mode: matchMode,
      interest_count: interests.length,
      country: country?.code || "UN"
    });

    socket.emit("find_match", {
      username,
      gender,
      country,
      interests,
      matchMode,
      blockedIds
    });
  }, [username, gender, country, interests, matchMode, blockedIds]);

  const executeJoinInviteRoom = useCallback(() => {
    if (!incomingRoomCode) return;
    trackEvent("invite_joined", { country: country?.code || "UN" });
    socket.emit("join_invite_room", {
      code: incomingRoomCode,
      profile: { username, gender, country }
    });
  }, [incomingRoomCode, username, gender, country]);

  const handleStartClick = () => {
    if (hasConsented) {
      beginMatchmaking();
    } else {
      setPendingAction("random");
      setShowConsent(true);
    }
  };

  const handleJoinInviteClick = () => {
    if (hasConsented) {
      executeJoinInviteRoom();
    } else {
      setPendingAction("join_invite");
      setShowConsent(true);
    }
  };

  const handleConsentConfirm = () => {
    sessionStorage.setItem("ghostchat_consented", "true");
    setHasConsented(true);
    setShowConsent(false);
    if (pendingAction === "join_invite") {
      executeJoinInviteRoom();
    } else {
      beginMatchmaking();
    }
  };

  const handleCreateInvite = () => {
    socket.emit("create_invite_room", { username, gender, country });
  };

  const handleCancelInvite = () => {
    if (inviteCode) {
      socket.emit("cancel_invite_room", inviteCode);
    }
    setInviteCode("");
    setWaitingGuest(null);
    setShowQrBox(false);
  };

  const handleStartInviteChat = () => {
    if (!inviteCode || !waitingGuest) return;
    if (!socket.connected) {
      socket.connect();
    }
    trackEvent("chat_started", {
      match_mode: "private_invite",
      country: country?.code || "UN"
    });
    socket.emit("start_invite_chat", {
      code: inviteCode,
      hostProfile: { username, gender, country }
    });
  };

  const inviteShareUrl = inviteCode
    ? `${window.location.origin}/?room=${inviteCode}`
    : "";

  const handleCopyInviteLink = async () => {
    if (!inviteShareUrl) return;
    try {
      await navigator.clipboard.writeText(inviteShareUrl);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleNativeShareInvite = async () => {
    if (!inviteShareUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "GhostChat — Private Ephemeral Room",
          text: `Join my private GhostChat room (${username} is waiting):`,
          url: inviteShareUrl
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyInviteLink();
  };

  const handleSendMessage = (text, replyTo) => {
    if (!socket.connected) {
      socket.connect();
    }
    socket.emit("send_message", {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      replyTo,
      vanish: vanishMode,
      sessionToken: sessionTokenRef.current,
      roomId: activeRoomIdRef.current
    });
  };

  const handleToggleVanishMode = (nextState) => {
    setVanishMode(nextState);
    socket.emit("toggle_vanish_mode", {
      enabled: nextState,
      sessionToken: sessionTokenRef.current,
      roomId: activeRoomIdRef.current
    });
    if (!nextState) {
      setMessages((prev) => prev.filter((m) => !m.vanish));
    }
    pushSystemEvent(
      nextState
        ? "👻 You turned on Vanish Mode — Only last 3 seen messages stay visible"
        : "👻 You turned off Vanish Mode",
      "vanish"
    );
  };

  const handleScreenshotDetected = useCallback(() => {
    if (chatStatus !== "connected") return;
    socket.emit("screenshot_taken", {
      sessionToken: sessionTokenRef.current,
      roomId: activeRoomIdRef.current
    });
    pushSystemEvent("📸 You took a screenshot of the chat!", "alert");
  }, [chatStatus, pushSystemEvent]);

  const handleReactMessage = (messageId, emoji) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, reactions: [...new Set([...(m.reactions || []), emoji])] }
          : m
      )
    );
    socket.emit("react_message", {
      messageId,
      emoji,
      sessionToken: sessionTokenRef.current,
      roomId: activeRoomIdRef.current
    });
  };

  const handleNextStranger = useCallback(() => {
    const token = sessionTokenRef.current;
    const roomId = activeRoomIdRef.current;
    activeRoomIdRef.current = null;
    sessionTokenRef.current = null;
    socket.emit("leave_chat", { sessionToken: token, roomId });
    beginMatchmaking();
  }, [beginMatchmaking]);

  const handleFallbackRandom = useCallback(() => {
    socket.emit("fallback_random");
  }, []);

  const handleBlockPartner = () => {
    if (partner?.id) {
      const updated = [...new Set([...blockedIds, partner.id])];
      setBlockedIds(updated);
      sessionStorage.setItem("ghostchat_blocked", JSON.stringify(updated));
    }
    const token = sessionTokenRef.current;
    const roomId = activeRoomIdRef.current;
    activeRoomIdRef.current = null;
    sessionTokenRef.current = null;
    socket.emit("leave_chat", { reported: true, sessionToken: token, roomId });
    beginMatchmaking();
  };

  const handleLeaveToHome = () => {
    const token = sessionTokenRef.current;
    const roomId = activeRoomIdRef.current;
    activeRoomIdRef.current = null;
    sessionTokenRef.current = null;
    socket.emit("leave_chat", { sessionToken: token, roomId });
    socket.emit("cancel_search");
    setMessages([]);
    setPartner(null);
    setVanishMode(false);
    setIsPrivateChat(false);
    setView("setup");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const toggleFaq = (idx) => {
    setOpenFaqIndex((prev) => (prev === idx ? -1 : idx));
  };

  if (view === "chat") {
    return (
      <div className="flex-1 w-full h-full flex flex-col min-h-0">
        <ChatWindow
          status={chatStatus}
          matchMode={matchMode}
          isPrivateChat={isPrivateChat}
          partner={partner}
          sharedInterests={sharedInterests}
          messages={messages}
          vanishMode={vanishMode}
          onToggleVanishMode={handleToggleVanishMode}
          onScreenshotDetected={handleScreenshotDetected}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
          onNextStranger={handleNextStranger}
          onLeaveToHome={handleLeaveToHome}
          onBlockPartner={handleBlockPartner}
          onFallbackRandom={handleFallbackRandom}
          partnerTyping={partnerTyping}
          partnerTabHidden={partnerTabHidden}
          systemNotice={systemNotice}
          endReason={endReason}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between">
      <section className="my-auto py-3">
        {(incomingRoomCode || guestLobbyInfo) && (
          <div className="max-w-2xl w-full mx-auto mb-5 glass-panel rounded-3xl p-5 sm:p-6 border border-accentSecondary/50 shadow-xl shadow-accentSecondary/10">
            {guestLobbyInfo ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center shrink-0">
                    <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                      ● Connected to Waiting Room #{guestLobbyInfo.code}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                      Waiting for <span className="text-accentSecondary">@{guestLobbyInfo.hostUsername}</span> to start chat...
                    </h2>
                    <p className="text-xs text-textMuted mt-0.5">
                      You joined as <strong className="text-white">@{username}</strong>. Chat will open automatically as soon as your friend taps Start!
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    socket.emit("cancel_search");
                    setGuestLobbyInfo(null);
                    setIncomingRoomCode("");
                    window.history.replaceState({}, "", window.location.pathname);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-textMuted hover:text-white shrink-0"
                >
                  Leave Room
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-accentSecondary/15 border border-accentSecondary/35 flex items-center justify-center shrink-0">
                    <UserPlus className="w-6 h-6 text-accentSecondary" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-accentSecondary">
                      Private Friend Invite • Room #{incomingRoomCode}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                      Your friend invited you to a private GhostChat!
                    </h2>
                    <p className="text-xs text-textMuted mt-0.5">
                      You will join with your handle <strong className="text-white">@{username}</strong> (edit below if you want).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleJoinInviteClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-accentPrimary to-accentSecondary text-white text-xs sm:text-sm font-bold shadow-lg shadow-accentPrimary/25 hover:brightness-110 transition-all shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Join Friend's Chat</span>
                </button>
              </div>
            )}
          </div>
        )}

        {inviteError && (
          <div className="max-w-2xl w-full mx-auto mb-4 px-4 py-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300 flex items-center justify-between">
            <span>{inviteError}</span>
            <button type="button" onClick={() => setInviteError("")}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div id="setup-card" className="scroll-mt-20">
          <SetupCard
            username={username}
            setUsername={setUsername}
            gender={gender}
            setGender={setGender}
            country={country}
            setCountry={setCountry}
            interests={interests}
            setInterests={setInterests}
            matchMode={matchMode}
            setMatchMode={setMatchMode}
            onStartClick={handleStartClick}
          />
        </div>

        <div className="max-w-2xl w-full mx-auto mt-5">
          <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-white/10 hover:border-accentPrimary/40 transition-all">
            {!inviteCode ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-accentPrimary/20 border border-accentPrimary/30 flex items-center justify-center shrink-0">
                    <UserPlus className="w-6 h-6 text-accentPrimary" />
                  </div>
                  <div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                      <h2 className="font-bold text-base sm:text-lg text-white">
                        Invite a Friend (Private Room)
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono font-semibold text-emerald-300">
                        Link & QR
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-textMuted mt-1 leading-relaxed">
                      Share a private invite link or QR code with a friend. See live when they join and start chatting instantly.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCreateInvite}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-2xl bg-accentPrimary/20 hover:bg-accentPrimary/30 border border-accentPrimary/45 text-xs font-bold text-white transition-all shrink-0"
                >
                  <QrCode className="w-4 h-4 text-accentPrimary" />
                  <span>Create Invite Link</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-accentPrimary animate-ping" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-accentPrimary">
                      Private Room #{inviteCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelInvite}
                    className="inline-flex items-center gap-1 text-xs text-textMuted hover:text-rose-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Close</span>
                  </button>
                </div>

                {waitingGuest ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Your friend is in the room & waiting!</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Joined as <strong className="text-white font-mono">@{waitingGuest.username}</strong> ({waitingGuest.gender} • {waitingGuest.country?.name})
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartInviteChat}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 hover:brightness-110 transition-all shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Chat Now</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-[#0c0c16] border border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-textMuted">
                      <Loader2 className="w-4 h-4 animate-spin text-accentPrimary shrink-0" />
                      <span>Waiting for your friend to open the link or scan QR...</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex-1 min-w-0 bg-[#0c0c16] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs font-mono text-slate-300 truncate select-all">
                    {inviteShareUrl}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyInviteLink}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
                    >
                      {inviteCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleNativeShareInvite}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-accentPrimary/20 hover:bg-accentPrimary/30 border border-accentPrimary/40 text-xs font-semibold text-white transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5 text-accentPrimary" />
                      <span>Share</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowQrBox((prev) => !prev)}
                      title="Show / Hide QR Code"
                      className={`p-2.5 rounded-xl border transition-colors ${
                        showQrBox
                          ? "bg-accentSecondary/20 border-accentSecondary text-accentSecondary"
                          : "bg-white/5 hover:bg-white/10 border-white/10 text-textMuted hover:text-white"
                      }`}
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {showQrBox && (
                  <div className="pt-2 flex flex-col items-center justify-center text-center">
                    <div className="p-3 rounded-2xl bg-white shadow-xl">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                          inviteShareUrl
                        )}`}
                        alt="Invite QR Code"
                        className="w-36 h-36 sm:w-40 sm:h-40"
                      />
                    </div>
                    <p className="text-[11px] text-textMuted mt-2">
                      Ask your friend to scan this QR with their phone camera
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="max-w-2xl w-full mx-auto mt-5">
          <Link
            to="/video"
            className="group glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 border border-white/10 hover:border-accentSecondary/50 transition-all relative overflow-hidden text-center sm:text-left"
          >
            <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accentPrimary/20 to-accentSecondary/20 border border-accentSecondary/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Video className="w-6 h-6 text-accentSecondary" />
              </div>

              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <h2 className="font-bold text-base sm:text-lg text-white">
                    1-on-1 Random Video Chat
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-mono font-semibold text-amber-300">
                    <Clock className="w-3 h-3" />
                    Coming Soon
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-textMuted mt-1.5 leading-relaxed">
                  Encrypted peer-to-peer WebRTC video calls with zero recording. Currently in active development.
                </p>
              </div>
            </div>

            <div className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-white/[0.06] group-hover:bg-accentSecondary/20 border border-white/10 group-hover:border-accentSecondary/40 text-xs font-semibold text-white shrink-0 transition-colors">
              <span>View Status</span>
              <ArrowUpRight className="w-4 h-4 text-accentSecondary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      <div className="max-w-4xl w-full mx-auto mt-6">
        <AdSlot slotId="ghostchat-home-banner" />
      </div>

      <section className="max-w-4xl w-full mx-auto mt-12 mb-8 space-y-14">
        <div>
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accentSecondary/10 border border-accentSecondary/25 text-xs font-semibold uppercase tracking-widest text-accentSecondary">
              <Zap className="w-3.5 h-3.5" />
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2.5 text-white">
              Start Chatting in Three Simple Steps
            </h2>
            <p className="text-xs sm:text-sm text-textMuted max-w-lg mx-auto mt-2">
              Jump straight into a conversation without registration, profiles, or permanent chat logs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-accentSecondary/40 transition-all"
              >
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-accentSecondary/15 border border-accentSecondary/30 text-xs font-mono font-bold text-accentSecondary">
                  STEP {item.step}
                </span>
                <h3 className="font-bold text-base text-white mt-3">
                  {item.title}
                </h3>
                <p className="text-xs text-textMuted mt-1.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accentPrimary/10 border border-accentPrimary/25 text-xs font-semibold uppercase tracking-widest text-accentPrimary">
              <Sparkles className="w-3.5 h-3.5" />
              Platform Features
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2.5 text-white">
              Everything Built Into GhostChat
            </h2>
            <p className="text-xs sm:text-sm text-textMuted max-w-lg mx-auto mt-2">
              Designed for spontaneous, private, and expressive conversations—explore what makes GhostChat different before you jump in.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURE_CARDS.map((feat, idx) => (
              <div
                key={idx}
                className={`glass-panel rounded-2xl p-5 ${feat.hoverBorder} transition-all duration-200 group flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-11 h-11 rounded-2xl border ${feat.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                    >
                      {feat.icon}
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-textMuted">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-white">{feat.title}</h3>
                  <p className="text-xs text-textMuted mt-1.5 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Why Zero-Log RAM-Only Privacy Matters
              </h2>
              <p className="text-xs sm:text-sm text-textMuted mt-1.5 leading-relaxed">
                Unlike conventional messaging platforms that archive transcripts and user metadata on cloud databases, GhostChat processes active chat rooms strictly inside volatile server memory. When a session ends, every message disappears permanently.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-white">No Account or Identity Trail</h3>
                <p className="text-xs text-textMuted mt-0.5 leading-relaxed">
                  Chat freely using a disposable handle without linking personal emails, phone numbers, or social profiles.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <EyeOff className="w-5 h-5 text-accentPrimary shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-white">Built-In Safety & Moderation</h3>
                <p className="text-xs text-textMuted mt-0.5 leading-relaxed">
                  Automated spam link protection paired with instant skip, block, and report controls keeps conversations safe.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-textMuted">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Always follow respectful communication standards while chatting.</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/about" className="text-accentPrimary hover:underline">
                About GhostChat
              </Link>
              <Link to="/guidelines" className="text-accentPrimary hover:underline">
                Community Guidelines
              </Link>
              <Link to="/privacy" className="text-accentPrimary hover:underline">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-accentSecondary">
              <HelpCircle className="w-3.5 h-3.5" />
              Got Questions?
            </span>
            <h2 className="text-xl sm:text-2xl font-bold mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className={`glass-panel rounded-2xl overflow-hidden transition-all ${
                    isOpen ? "border-accentPrimary/45 shadow-lg shadow-accentPrimary/5" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-white">
                      {item.q}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 bg-accentPrimary/20 border-accentPrimary/40 text-accentPrimary" : "text-textMuted"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-textMuted leading-relaxed border-t border-white/[0.05]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ConsentModal
        isOpen={showConsent}
        onConfirm={handleConsentConfirm}
        onClose={() => setShowConsent(false)}
      />
    </div>
  );
}