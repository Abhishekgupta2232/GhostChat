const express = require("express");
const http = require("http");
const crypto = require("crypto");
const { Server } = require("socket.io");
const cors = require("cors");

const {
  generateUniqueUsername,
  isUsernameAvailable,
  claimUsername,
  releaseUsernameBySocket
} = require("./usernameManager");

const {
  addToQueue,
  removeFromQueue,
  fallbackToRandom,
  getRoomInfo,
  rebindRandomSocket,
  incrementMsgCount,
  leaveRoom
} = require("./matchmaking");

const {
  checkRateLimit,
  filterMessage,
  clearRateLimit
} = require("./safetyFilter");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "online",
    service: "GhostChat Ephemeral Server",
    storage: "zero-database-ram-only"
  });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingTimeout: 150000,
  pingInterval: 25000
});

// Ephemeral RAM-only Invite Rooms: code -> { code, hostId, hostProfile, hostTimer, guestId, guestProfile, guestTimer }
const inviteRooms = new Map();

// Active private room mapping: socketId -> { roomId, partnerId, msgCount }
const privateRooms = new Map();

// Ephemeral reconnection sessions: sessionToken -> { socketId, roomId, isPrivate, timer }
const activeSessions = new Map();
const socketToToken = new Map();

const RECONNECT_GRACE_MS = 150000; // 2.5 minutes grace period for mobile OS background suspension

function createSessionForSocket(socketId, roomId, isPrivate = false) {
  clearSessionBySocket(socketId);
  const token = crypto.randomBytes(16).toString("hex");
  activeSessions.set(token, {
    socketId,
    roomId,
    isPrivate,
    timer: null
  });
  socketToToken.set(socketId, token);
  return token;
}

function clearSessionBySocket(socketId) {
  const token = socketToToken.get(socketId);
  if (!token) return;
  const session = activeSessions.get(token);
  if (session?.timer) clearTimeout(session.timer);
  activeSessions.delete(token);
  socketToToken.delete(socketId);
}

function broadcastOnlineCount() {
  const count = io.engine.clientsCount;
  io.emit("online_count", count);
}

function getAnyActiveRoom(socketId) {
  return getRoomInfo(socketId) || privateRooms.get(socketId) || null;
}

function findPendingInviteBySocket(socketId) {
  for (const [code, room] of inviteRooms.entries()) {
    if (room.hostId === socketId) return { code, room, role: "host" };
    if (room.guestId === socketId) return { code, room, role: "guest" };
  }
  return null;
}

function rebindPrivateSocket(oldSocketId, newSocketId) {
  const info = privateRooms.get(oldSocketId);
  if (!info) return null;

  privateRooms.delete(oldSocketId);
  privateRooms.set(newSocketId, info);

  const partnerInfo = privateRooms.get(info.partnerId);
  if (partnerInfo && partnerInfo.partnerId === oldSocketId) {
    partnerInfo.partnerId = newSocketId;
  }

  return info;
}

function performRebind(socket, sessionToken, roomId) {
  if (!sessionToken) return null;
  const session = activeSessions.get(sessionToken);
  if (!session) return null;
  if (roomId && session.roomId !== roomId) return null;

  if (session.timer) {
    clearTimeout(session.timer);
    session.timer = null;
  }

  const oldSocketId = session.socketId;
  if (oldSocketId !== socket.id) {
    socketToToken.delete(oldSocketId);
    socketToToken.set(socket.id, sessionToken);
    session.socketId = socket.id;

    const roomInfo = session.isPrivate
      ? rebindPrivateSocket(oldSocketId, socket.id)
      : rebindRandomSocket(oldSocketId, socket.id);

    if (!roomInfo) {
      activeSessions.delete(sessionToken);
      socketToToken.delete(socket.id);
      return null;
    }

    socket.join(roomInfo.roomId);
    releaseUsernameBySocket(oldSocketId);
    clearRateLimit(oldSocketId);
    io.to(roomInfo.partnerId).emit("partner_tab_visibility", true);
    return roomInfo;
  }

  return getAnyActiveRoom(socket.id);
}

function resolveActiveRoom(socket, sessionToken = null, roomId = null) {
  const direct = getAnyActiveRoom(socket.id);
  if (direct) return direct;
  if (sessionToken) {
    return performRebind(socket, sessionToken, roomId);
  }
  return null;
}

// Clean up any private invite room owned or joined by a socket
function cleanupInviteState(socketId, notifyPartner = true) {
  const activePriv = privateRooms.get(socketId);
  if (activePriv) {
    privateRooms.delete(socketId);
    privateRooms.delete(activePriv.partnerId);
    clearSessionBySocket(socketId);
    clearSessionBySocket(activePriv.partnerId);
    if (notifyPartner) {
      io.to(activePriv.partnerId).emit("partner_disconnected", {
        reason: "Your friend left the private chat."
      });
    }
  }

  for (const [code, room] of inviteRooms.entries()) {
    if (room.hostId === socketId) {
      if (room.hostTimer) clearTimeout(room.hostTimer);
      if (room.guestTimer) clearTimeout(room.guestTimer);
      if (room.guestId && notifyPartner) {
        io.to(room.guestId).emit("invite_room_closed", {
          reason: "Your friend closed the invite room."
        });
      }
      inviteRooms.delete(code);
    } else if (room.guestId === socketId) {
      if (room.guestTimer) clearTimeout(room.guestTimer);
      room.guestTimer = null;
      room.guestId = null;
      room.guestProfile = null;
      if (notifyPartner) {
        io.to(room.hostId).emit("invite_guest_left");
      }
    }
  }
}

function finalizeDisconnect(socketId) {
  clearSessionBySocket(socketId);
  cleanupInviteState(socketId, true);
  const prev = leaveRoom(socketId);
  if (prev) {
    clearSessionBySocket(prev.partnerId);
    io.to(prev.partnerId).emit("partner_disconnected", {
      reason: "Stranger disconnected."
    });
  }
  releaseUsernameBySocket(socketId);
  clearRateLimit(socketId);
}

io.on("connection", (socket) => {
  const initialUsername = generateUniqueUsername(socket.id);
  socket.emit("assigned_username", initialUsername);
  broadcastOnlineCount();

  socket.on("rebind_session", ({ sessionToken, roomId } = {}) => {
    const roomInfo = performRebind(socket, sessionToken, roomId);
    if (!roomInfo) {
      socket.emit("partner_disconnected", {
        reason: "Connection timed out while you were away."
      });
      return;
    }
    socket.emit("session_rebound", { roomId: roomInfo.roomId });
  });

  // Rebind pending invite room host or guest after mobile app-switch (e.g., sharing link on WhatsApp)
  socket.on("rebind_invite_room", ({ code, role } = {}) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const room = inviteRooms.get(cleanCode);
    if (!room) {
      if (role === "host") {
        socket.emit("invite_room_closed", {
          reason: "Your invite room expired while away."
        });
      }
      return;
    }

    if (role === "host") {
      if (room.hostTimer) {
        clearTimeout(room.hostTimer);
        room.hostTimer = null;
      }
      const oldHostId = room.hostId;
      room.hostId = socket.id;
      room.hostProfile.id = socket.id;
      if (oldHostId !== socket.id) {
        releaseUsernameBySocket(oldHostId);
      }
      socket.emit("invite_room_rebound", {
        code: cleanCode,
        guest: room.guestProfile
      });
    } else if (role === "guest" && room.guestProfile) {
      if (room.guestTimer) {
        clearTimeout(room.guestTimer);
        room.guestTimer = null;
      }
      const oldGuestId = room.guestId;
      room.guestId = socket.id;
      room.guestProfile.id = socket.id;
      if (oldGuestId !== socket.id) {
        releaseUsernameBySocket(oldGuestId);
      }
      io.to(room.hostId).emit("invite_guest_joined", {
        code: cleanCode,
        guest: room.guestProfile
      });
    }
  });

  socket.on("request_new_username", () => {
    const newName = generateUniqueUsername(socket.id);
    socket.emit("assigned_username", newName);
  });

  socket.on("check_username", (rawName) => {
    const result = isUsernameAvailable(rawName, socket.id);
    socket.emit("username_status", result);
  });

  socket.on("latency_ping", (clientTimestamp) => {
    socket.emit("latency_pong", clientTimestamp);
  });

  // ==========================================
  // PRIVATE INVITE ROOM EVENTS
  // ==========================================

  socket.on("create_invite_room", (profile) => {
    cleanupInviteState(socket.id, true);

    const claim = claimUsername(profile?.username, socket.id);
    const finalUsername = claim.success
      ? claim.username
      : generateUniqueUsername(socket.id);

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    inviteRooms.set(code, {
      code,
      hostId: socket.id,
      hostTimer: null,
      hostProfile: {
        id: socket.id,
        username: finalUsername,
        gender: profile?.gender || "Other",
        country: profile?.country || { code: "UN", name: "Anonymous", flag: "🌍" }
      },
      guestId: null,
      guestTimer: null,
      guestProfile: null
    });

    socket.emit("invite_room_created", { code });
  });

  socket.on("cancel_invite_room", (code) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const room = inviteRooms.get(cleanCode);
    if (room) {
      if (room.hostTimer) clearTimeout(room.hostTimer);
      if (room.guestTimer) clearTimeout(room.guestTimer);
      if (room.guestId && room.guestId !== socket.id) {
        io.to(room.guestId).emit("invite_room_closed", {
          reason: "Your friend canceled the invite."
        });
      }
      inviteRooms.delete(cleanCode);
    }
  });

  socket.on("join_invite_room", ({ code, profile }) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const room = inviteRooms.get(cleanCode);

    if (!room) {
      socket.emit("invite_error", "This invite link has expired or does not exist.");
      return;
    }

    if (room.hostId === socket.id) {
      socket.emit("invite_error", "You cannot join your own invite link in the same tab.");
      return;
    }

    if (room.guestId && room.guestId !== socket.id) {
      socket.emit("invite_error", "This private room already has a friend waiting.");
      return;
    }

    if (room.guestTimer) {
      clearTimeout(room.guestTimer);
      room.guestTimer = null;
    }

    const claim = claimUsername(profile?.username, socket.id);
    const finalUsername = claim.success
      ? claim.username
      : generateUniqueUsername(socket.id);

    socket.emit("assigned_username", finalUsername);

    room.guestId = socket.id;
    room.guestProfile = {
      id: socket.id,
      username: finalUsername,
      gender: profile?.gender || "Other",
      country: profile?.country || { code: "UN", name: "Anonymous", flag: "🌍" }
    };

    socket.emit("invite_waiting_for_host", {
      code: cleanCode,
      hostUsername: room.hostProfile.username
    });

    io.to(room.hostId).emit("invite_guest_joined", {
      code: cleanCode,
      guest: room.guestProfile
    });
  });

  socket.on("start_invite_chat", ({ code, hostProfile }) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const room = inviteRooms.get(cleanCode);

    if (!room || !room.guestId) {
      socket.emit("invite_error", "Your friend is no longer in the waiting room.");
      return;
    }

    // Rebind host socket automatically if host returned from background and clicked Start immediately
    if (room.hostId !== socket.id) {
      if (room.hostTimer) {
        clearTimeout(room.hostTimer);
        room.hostTimer = null;
      }
      releaseUsernameBySocket(room.hostId);
      room.hostId = socket.id;
    }

    const hostSocket = io.sockets.sockets.get(room.hostId);
    const guestSocket = io.sockets.sockets.get(room.guestId);

    if (!hostSocket || !guestSocket) {
      if (room.hostTimer) clearTimeout(room.hostTimer);
      if (room.guestTimer) clearTimeout(room.guestTimer);
      inviteRooms.delete(cleanCode);
      socket.emit("invite_error", "Friend disconnected before chat started.");
      return;
    }

    if (room.hostTimer) clearTimeout(room.hostTimer);
    if (room.guestTimer) clearTimeout(room.guestTimer);

    const claim = claimUsername(hostProfile?.username, socket.id);
    const updatedHost = {
      id: socket.id,
      username: claim.success ? claim.username : room.hostProfile.username,
      gender: hostProfile?.gender || room.hostProfile.gender,
      country: hostProfile?.country || room.hostProfile.country
    };

    const roomId = `priv_${cleanCode}_${Date.now()}`;
    hostSocket.join(roomId);
    guestSocket.join(roomId);

    privateRooms.set(room.hostId, {
      roomId,
      partnerId: room.guestId,
      msgCount: 0
    });
    privateRooms.set(room.guestId, {
      roomId,
      partnerId: room.hostId,
      msgCount: 0
    });

    const hostToken = createSessionForSocket(room.hostId, roomId, true);
    const guestToken = createSessionForSocket(room.guestId, roomId, true);

    inviteRooms.delete(cleanCode);

    hostSocket.emit("match_found", {
      roomId,
      sessionToken: hostToken,
      isPrivateInvite: true,
      sharedInterests: ["Private Invite"],
      partner: room.guestProfile
    });

    guestSocket.emit("match_found", {
      roomId,
      sessionToken: guestToken,
      isPrivateInvite: true,
      sharedInterests: ["Private Invite"],
      partner: updatedHost
    });
  });

  // ==========================================
  // RANDOM / INTEREST MATCHMAKING EVENTS
  // ==========================================

  socket.on("find_match", (payload) => {
    clearSessionBySocket(socket.id);
    cleanupInviteState(socket.id, true);
    const prev = leaveRoom(socket.id);
    if (prev) {
      clearSessionBySocket(prev.partnerId);
      socket.leave(prev.roomId);
      io.to(prev.partnerId).emit("partner_disconnected", {
        reason: "Stranger left the chat."
      });
    }

    const claim = claimUsername(payload?.username, socket.id);
    const finalUsername = claim.success
      ? claim.username
      : generateUniqueUsername(socket.id);

    socket.emit("assigned_username", finalUsername);

    const result = addToQueue({
      socketId: socket.id,
      username: finalUsername,
      gender: payload?.gender,
      country: payload?.country,
      interests: payload?.interests,
      matchMode: payload?.matchMode,
      blockedIds: payload?.blockedIds
    });

    if (result.matched) {
      const socketA = io.sockets.sockets.get(result.userA.socketId);
      const socketB = io.sockets.sockets.get(result.userB.socketId);

      if (socketA && socketB) {
        socketA.join(result.roomId);
        socketB.join(result.roomId);

        const tokenA = createSessionForSocket(result.userA.socketId, result.roomId, false);
        const tokenB = createSessionForSocket(result.userB.socketId, result.roomId, false);

        socketA.emit("match_found", {
          roomId: result.roomId,
          sessionToken: tokenA,
          sharedInterests: result.sharedInterests,
          partner: {
            id: result.userB.socketId,
            username: result.userB.username,
            gender: result.userB.gender,
            country: result.userB.country
          }
        });

        socketB.emit("match_found", {
          roomId: result.roomId,
          sessionToken: tokenB,
          sharedInterests: result.sharedInterests,
          partner: {
            id: result.userA.socketId,
            username: result.userA.username,
            gender: result.userA.gender,
            country: result.userA.country
          }
        });
      }
    } else {
      socket.emit("searching", { matchMode: payload?.matchMode || "random" });
    }
  });

  socket.on("fallback_random", () => {
    const result = fallbackToRandom(socket.id);
    if (result.matched) {
      const socketA = io.sockets.sockets.get(result.userA.socketId);
      const socketB = io.sockets.sockets.get(result.userB.socketId);

      if (socketA && socketB) {
        socketA.join(result.roomId);
        socketB.join(result.roomId);

        const tokenA = createSessionForSocket(result.userA.socketId, result.roomId, false);
        const tokenB = createSessionForSocket(result.userB.socketId, result.roomId, false);

        socketA.emit("match_found", {
          roomId: result.roomId,
          sessionToken: tokenA,
          sharedInterests: result.sharedInterests,
          partner: {
            id: result.userB.socketId,
            username: result.userB.username,
            gender: result.userB.gender,
            country: result.userB.country
          }
        });

        socketB.emit("match_found", {
          roomId: result.roomId,
          sessionToken: tokenB,
          sharedInterests: result.sharedInterests,
          partner: {
            id: result.userA.socketId,
            username: result.userA.username,
            gender: result.userA.gender,
            country: result.userA.country
          }
        });
      }
    }
  });

  socket.on("cancel_search", () => {
    removeFromQueue(socket.id);
    clearSessionBySocket(socket.id);
    cleanupInviteState(socket.id, true);
  });

  // ==========================================
  // SHARED REAL-TIME MESSAGING & VANISH EVENTS
  // ==========================================

  socket.on("send_message", (data) => {
    const roomInfo = resolveActiveRoom(socket, data?.sessionToken, data?.roomId);
    if (!roomInfo) {
      socket.emit("partner_disconnected", {
        reason: "Session expired while away. Find a new stranger!"
      });
      return;
    }

    if (!checkRateLimit(socket.id)) {
      socket.emit("system_warning", "You are sending messages too fast. Slow down!");
      return;
    }

    const filtered = filterMessage(data?.text, roomInfo.msgCount || 0);
    if (!filtered.allowed) {
      socket.emit("system_warning", filtered.reason);
      return;
    }

    if (getRoomInfo(socket.id)) {
      incrementMsgCount(socket.id);
    } else if (privateRooms.has(socket.id)) {
      privateRooms.get(socket.id).msgCount += 1;
    }

    const messagePacket = {
      id: data?.id || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      senderId: socket.id,
      text: filtered.text,
      replyTo: data?.replyTo || null,
      vanish: Boolean(data?.vanish),
      timestamp: Date.now()
    };

    io.to(roomInfo.partnerId).emit("receive_message", messagePacket);
    socket.emit("message_sent", messagePacket);
  });

  socket.on("mark_seen", (payload) => {
    const messageIds = Array.isArray(payload) ? payload : payload?.messageIds;
    const roomInfo = resolveActiveRoom(socket, payload?.sessionToken, payload?.roomId);
    if (!roomInfo || !Array.isArray(messageIds) || !messageIds.length) return;
    io.to(roomInfo.partnerId).emit("messages_seen", messageIds);
  });

  socket.on("toggle_vanish_mode", (payload) => {
    const enabled = typeof payload === "boolean" ? payload : payload?.enabled;
    const roomInfo = resolveActiveRoom(socket, payload?.sessionToken, payload?.roomId);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("vanish_mode_changed", Boolean(enabled));
  });

  socket.on("screenshot_taken", (payload) => {
    const roomInfo = resolveActiveRoom(socket, payload?.sessionToken, payload?.roomId);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_screenshot");
  });

  socket.on("react_message", ({ messageId, emoji, sessionToken, roomId }) => {
    const roomInfo = resolveActiveRoom(socket, sessionToken, roomId);
    if (!roomInfo || !messageId || !emoji) return;

    io.to(roomInfo.partnerId).emit("message_reacted", {
      messageId,
      emoji,
      by: socket.id
    });
  });

  socket.on("typing", (payload) => {
    const isTyping = typeof payload === "boolean" ? payload : payload?.isTyping;
    const roomInfo = resolveActiveRoom(socket, payload?.sessionToken, payload?.roomId);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_typing", Boolean(isTyping));
  });

  socket.on("tab_visibility", (payload) => {
    const isVisible = typeof payload === "boolean" ? payload : payload?.isVisible;
    const roomInfo = resolveActiveRoom(socket, payload?.sessionToken, payload?.roomId);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_tab_visibility", Boolean(isVisible));
  });

  socket.on("leave_chat", ({ reported = false, sessionToken, roomId } = {}) => {
    resolveActiveRoom(socket, sessionToken, roomId);
    clearSessionBySocket(socket.id);
    cleanupInviteState(socket.id, true);
    const prev = leaveRoom(socket.id);
    if (prev) {
      clearSessionBySocket(prev.partnerId);
      socket.leave(prev.roomId);
      io.to(prev.partnerId).emit("partner_disconnected", {
        reason: reported
          ? "Chat ended by stranger."
          : "Stranger disconnected."
      });
    }
  });

  socket.on("disconnect", () => {
    const token = socketToToken.get(socket.id);
    const session = token ? activeSessions.get(token) : null;
    const activeRoom = getAnyActiveRoom(socket.id);
    const pendingInvite = findPendingInviteBySocket(socket.id);

    if (session && activeRoom) {
      io.to(activeRoom.partnerId).emit("partner_tab_visibility", false);
      session.timer = setTimeout(() => {
        finalizeDisconnect(session.socketId);
        broadcastOnlineCount();
      }, RECONNECT_GRACE_MS);
    } else if (pendingInvite) {
      const { code, room, role } = pendingInvite;
      if (role === "host") {
        room.hostTimer = setTimeout(() => {
          const current = inviteRooms.get(code);
          if (current && current.hostId === socket.id) {
            cleanupInviteState(socket.id, true);
            releaseUsernameBySocket(socket.id);
            broadcastOnlineCount();
          }
        }, RECONNECT_GRACE_MS);
      } else {
        room.guestTimer = setTimeout(() => {
          const current = inviteRooms.get(code);
          if (current && current.guestId === socket.id) {
            cleanupInviteState(socket.id, true);
            releaseUsernameBySocket(socket.id);
            broadcastOnlineCount();
          }
        }, RECONNECT_GRACE_MS);
      }
    } else {
      finalizeDisconnect(socket.id);
    }

    broadcastOnlineCount();
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`👻 GhostChat server running on http://localhost:${PORT}`);
});