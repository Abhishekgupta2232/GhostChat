const express = require("express");
const http = require("http");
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
  // 2.5 minutes (150,000 ms) timeout so switching apps/notifications on mobile doesn't drop chat
  pingTimeout: 150000,
  pingInterval: 25000
});

// Ephemeral RAM-only Invite Rooms: code -> { hostId, hostProfile, guestId, guestProfile }
const inviteRooms = new Map();

// Active private room mapping: socketId -> { roomId, partnerId, msgCount }
const privateRooms = new Map();

function broadcastOnlineCount() {
  const count = io.engine.clientsCount;
  io.emit("online_count", count);
}

// Unified helper to lookup either random matchmaking room or private invite room
function getAnyActiveRoom(socketId) {
  return getRoomInfo(socketId) || privateRooms.get(socketId) || null;
}

// Clean up any private invite room owned or joined by a socket
function cleanupInviteState(socketId, notifyPartner = true) {
  // 1. Check active private chat room
  const activePriv = privateRooms.get(socketId);
  if (activePriv) {
    privateRooms.delete(socketId);
    privateRooms.delete(activePriv.partnerId);
    if (notifyPartner) {
      io.to(activePriv.partnerId).emit("partner_disconnected", {
        reason: "Your friend left the private chat."
      });
    }
  }

  // 2. Check pending invite rooms
  for (const [code, room] of inviteRooms.entries()) {
    if (room.hostId === socketId) {
      if (room.guestId && notifyPartner) {
        io.to(room.guestId).emit("invite_room_closed", {
          reason: "Your friend closed the invite room."
        });
      }
      inviteRooms.delete(code);
    } else if (room.guestId === socketId) {
      room.guestId = null;
      room.guestProfile = null;
      if (notifyPartner) {
        io.to(room.hostId).emit("invite_guest_left");
      }
    }
  }
}

io.on("connection", (socket) => {
  const initialUsername = generateUniqueUsername(socket.id);
  socket.emit("assigned_username", initialUsername);
  broadcastOnlineCount();

  // Verify whether client's active room is still alive after returning from background
  socket.on("verify_room", ({ roomId } = {}) => {
    if (!roomId) return;
    const activeRoom = getAnyActiveRoom(socket.id);
    if (!activeRoom || activeRoom.roomId !== roomId) {
      socket.emit("partner_disconnected", {
        reason: "Connection timed out while you were away."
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

  // 1. Host creates a private invite code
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
      hostProfile: {
        id: socket.id,
        username: finalUsername,
        gender: profile?.gender || "Other",
        country: profile?.country || { code: "UN", name: "Anonymous", flag: "🌍" }
      },
      guestId: null,
      guestProfile: null
    });

    socket.emit("invite_room_created", { code });
  });

  // 2. Host cancels the invite room
  socket.on("cancel_invite_room", (code) => {
    const room = inviteRooms.get(code);
    if (room && room.hostId === socket.id) {
      if (room.guestId) {
        io.to(room.guestId).emit("invite_room_closed", {
          reason: "Your friend canceled the invite."
        });
      }
      inviteRooms.delete(code);
    }
  });

  // 3. Guest opens invite link and enters waiting lobby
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

    // Tell guest they are waiting for host to click "Start Chat"
    socket.emit("invite_waiting_for_host", {
      code: cleanCode,
      hostUsername: room.hostProfile.username
    });

    // Notify host immediately on their Home card!
    io.to(room.hostId).emit("invite_guest_joined", {
      code: cleanCode,
      guest: room.guestProfile
    });
  });

  // 4. Host clicks "Start Chat" when friend is waiting
  socket.on("start_invite_chat", ({ code, hostProfile }) => {
    const cleanCode = String(code || "").trim().toUpperCase();
    const room = inviteRooms.get(cleanCode);

    if (!room || room.hostId !== socket.id || !room.guestId) {
      socket.emit("invite_error", "Your friend is no longer in the waiting room.");
      return;
    }

    const hostSocket = io.sockets.sockets.get(room.hostId);
    const guestSocket = io.sockets.sockets.get(room.guestId);

    if (!hostSocket || !guestSocket) {
      inviteRooms.delete(cleanCode);
      socket.emit("invite_error", "Friend disconnected before chat started.");
      return;
    }

    // Update latest host username/gender/country if modified before clicking Start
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

    inviteRooms.delete(cleanCode);

    // Launch ChatWindow simultaneously for both friends!
    hostSocket.emit("match_found", {
      roomId,
      isPrivateInvite: true,
      sharedInterests: ["Private Invite"],
      partner: room.guestProfile
    });

    guestSocket.emit("match_found", {
      roomId,
      isPrivateInvite: true,
      sharedInterests: ["Private Invite"],
      partner: updatedHost
    });
  });

  // ==========================================
  // RANDOM / INTEREST MATCHMAKING EVENTS
  // ==========================================

  socket.on("find_match", (payload) => {
    cleanupInviteState(socket.id, true);
    const prev = leaveRoom(socket.id);
    if (prev) {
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

        socketA.emit("match_found", {
          roomId: result.roomId,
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

        socketA.emit("match_found", {
          roomId: result.roomId,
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
    cleanupInviteState(socket.id, true);
  });

  // ==========================================
  // SHARED REAL-TIME MESSAGING & VANISH EVENTS
  // ==========================================

  socket.on("send_message", (data) => {
    const roomInfo = getAnyActiveRoom(socket.id);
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

  socket.on("mark_seen", (messageIds) => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo || !Array.isArray(messageIds) || !messageIds.length) return;
    io.to(roomInfo.partnerId).emit("messages_seen", messageIds);
  });

  socket.on("toggle_vanish_mode", (enabled) => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("vanish_mode_changed", Boolean(enabled));
  });

  socket.on("screenshot_taken", () => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_screenshot");
  });

  socket.on("react_message", ({ messageId, emoji }) => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo || !messageId || !emoji) return;

    io.to(roomInfo.partnerId).emit("message_reacted", {
      messageId,
      emoji,
      by: socket.id
    });
  });

  socket.on("typing", (isTyping) => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_typing", Boolean(isTyping));
  });

  socket.on("tab_visibility", (isVisible) => {
    const roomInfo = getAnyActiveRoom(socket.id);
    if (!roomInfo) return;
    io.to(roomInfo.partnerId).emit("partner_tab_visibility", Boolean(isVisible));
  });

  socket.on("leave_chat", ({ reported = false } = {}) => {
    cleanupInviteState(socket.id, true);
    const prev = leaveRoom(socket.id);
    if (prev) {
      socket.leave(prev.roomId);
      io.to(prev.partnerId).emit("partner_disconnected", {
        reason: reported
          ? "Chat ended by stranger."
          : "Stranger disconnected."
      });
    }
  });

  socket.on("disconnect", () => {
    cleanupInviteState(socket.id, true);
    const prev = leaveRoom(socket.id);
    if (prev) {
      io.to(prev.partnerId).emit("partner_disconnected", {
        reason: "Stranger disconnected."
      });
    }
    releaseUsernameBySocket(socket.id);
    clearRateLimit(socket.id);
    broadcastOnlineCount();
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`👻 GhostChat server running on http://localhost:${PORT}`);
});