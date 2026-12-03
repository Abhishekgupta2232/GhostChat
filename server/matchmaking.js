// RAM-only matchmaking queues & active chat pairs
const waitingQueue = []; // Array of user queue objects
const activeRooms = new Map(); // socket.id -> { roomId, partnerId, msgCount }

function normalizeInterests(interests) {
  if (!Array.isArray(interests)) return [];
  return [
    ...new Set(
      interests
        .map((i) => String(i).trim().toLowerCase().slice(0, 24))
        .filter(Boolean)
    )
  ].slice(0, 10);
}

function findSharedInterests(listA, listB) {
  if (!listA.length || !listB.length) return [];
  const setB = new Set(listB);
  return listA.filter((item) => setB.has(item));
}

function removeFromQueue(socketId) {
  const idx = waitingQueue.findIndex((u) => u.socketId === socketId);
  if (idx !== -1) {
    waitingQueue.splice(idx, 1);
  }
}

function addToQueue(userEntry) {
  removeFromQueue(userEntry.socketId);

  const normalizedUser = {
    socketId: userEntry.socketId,
    username: userEntry.username,
    gender: userEntry.gender || "Other",
    country: userEntry.country || { name: "Unknown", flag: "🌍", code: "UN" },
    interests: normalizeInterests(userEntry.interests),
    matchMode: userEntry.matchMode === "interest" ? "interest" : "random",
    blockedIds: new Set(Array.isArray(userEntry.blockedIds) ? userEntry.blockedIds : []),
    joinedAt: Date.now()
  };

  let matchedIndex = -1;
  let sharedInterests = [];

  for (let i = 0; i < waitingQueue.length; i++) {
    const candidate = waitingQueue[i];

    // Never match with self or blocked users
    if (candidate.socketId === normalizedUser.socketId) continue;
    if (
      normalizedUser.blockedIds.has(candidate.socketId) ||
      candidate.blockedIds.has(normalizedUser.socketId)
    ) {
      continue;
    }

    const common = findSharedInterests(normalizedUser.interests, candidate.interests);

    if (normalizedUser.matchMode === "interest" || candidate.matchMode === "interest") {
      // At least one side wants an interest match -> require >= 1 shared interest
      if (common.length > 0) {
        matchedIndex = i;
        sharedInterests = common;
        break;
      }
    } else {
      // Both are in random mode -> instant match (still highlight common interests if any)
      matchedIndex = i;
      sharedInterests = common;
      break;
    }
  }

  if (matchedIndex !== -1) {
    const partner = waitingQueue.splice(matchedIndex, 1)[0];
    const roomId = `room_${normalizedUser.socketId}_${partner.socketId}_${Date.now()}`;

    activeRooms.set(normalizedUser.socketId, {
      roomId,
      partnerId: partner.socketId,
      msgCount: 0
    });

    activeRooms.set(partner.socketId, {
      roomId,
      partnerId: normalizedUser.socketId,
      msgCount: 0
    });

    return {
      matched: true,
      roomId,
      userA: normalizedUser,
      userB: partner,
      sharedInterests
    };
  }

  // No match yet -> push to queue
  waitingQueue.push(normalizedUser);
  return { matched: false };
}

// Switch an already waiting user from 'interest' mode to 'random' mode (Auto-Fallback)
function fallbackToRandom(socketId) {
  const idx = waitingQueue.findIndex((u) => u.socketId === socketId);
  if (idx === -1) return { matched: false };

  const user = waitingQueue.splice(idx, 1)[0];
  user.matchMode = "random";
  return addToQueue(user);
}

function getRoomInfo(socketId) {
  return activeRooms.get(socketId) || null;
}

// Rebind an active random room from a dropped mobile socketId to a reconnected socketId
function rebindRandomSocket(oldSocketId, newSocketId) {
  const info = activeRooms.get(oldSocketId);
  if (!info) return null;

  activeRooms.delete(oldSocketId);
  activeRooms.set(newSocketId, info);

  const partnerInfo = activeRooms.get(info.partnerId);
  if (partnerInfo && partnerInfo.partnerId === oldSocketId) {
    partnerInfo.partnerId = newSocketId;
  }

  return info;
}

function incrementMsgCount(socketId) {
  const info = activeRooms.get(socketId);
  if (info) {
    info.msgCount += 1;
    return info.msgCount;
  }
  return 0;
}

function leaveRoom(socketId) {
  removeFromQueue(socketId);
  const info = activeRooms.get(socketId);
  if (!info) return null;

  activeRooms.delete(socketId);
  activeRooms.delete(info.partnerId);

  return {
    roomId: info.roomId,
    partnerId: info.partnerId
  };
}

module.exports = {
  addToQueue,
  removeFromQueue,
  fallbackToRandom,
  getRoomInfo,
  rebindRandomSocket,
  incrementMsgCount,
  leaveRoom
};