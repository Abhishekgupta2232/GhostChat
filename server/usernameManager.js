const ADJECTIVES = [
  "Silent", "Neon", "Velvet", "Shadow", "Cosmic", "Mystic", "Cyber", "Phantom",
  "Midnight", "Lunar", "Astral", "Hidden", "Echo", "Frost", "Ghostly", "Obsidian",
  "Velour", "Zero", "Stealth", "Vapor", "Hollow", "Crimson", "Emerald", "Electric",
  "Nocturnal", "Drift", "Mirage", "Nova", "Onyx", "Silver", "Rogue", "Cipher"
];

const NOUNS = [
  "Specter", "Wisp", "Walker", "Drifter", "Pulse", "Vibe", "Spark", "Raven",
  "Wolf", "Fox", "Nomad", "Spirit", "Shade", "Soul", "Hawk", "Glitch",
  "Orbit", "Comet", "Stranger", "Echo", "Byte", "Pixel", "Zenith", "Enigma",
  "Horizon", "Vortex", "Shadow", "Cloud", "Lynx", "Falcon", "Ghost", "Mist"
];

// Stores lowercase username -> socket.id (RAM only, zero persistence)
const activeUsernames = new Map();

function sanitizeUsername(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20);
}

function generateUniqueUsername(socketId) {
  let candidate = "";
  let attempts = 0;

  while (attempts < 50) {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    const num = Math.floor(10 + Math.random() * 89); // 10-99
    candidate = `${adj}${noun}_${num}`;

    if (!activeUsernames.has(candidate.toLowerCase())) {
      break;
    }
    attempts++;
  }

  if (activeUsernames.has(candidate.toLowerCase())) {
    candidate = `Ghost_${Date.now().toString().slice(-5)}`;
  }

  if (socketId) {
    releaseUsernameBySocket(socketId);
    activeUsernames.set(candidate.toLowerCase(), socketId);
  }

  return candidate;
}

function isUsernameAvailable(rawName, currentSocketId) {
  const clean = sanitizeUsername(rawName);
  if (clean.length < 3) {
    return { available: false, reason: "Min 3 characters" };
  }

  const lower = clean.toLowerCase();
  const owner = activeUsernames.get(lower);

  if (!owner || owner === currentSocketId) {
    return { available: true, clean };
  }

  return { available: false, reason: "Already taken" };
}

function claimUsername(rawName, socketId) {
  const check = isUsernameAvailable(rawName, socketId);
  if (!check.available) {
    return { success: false, reason: check.reason };
  }

  releaseUsernameBySocket(socketId);
  activeUsernames.set(check.clean.toLowerCase(), socketId);
  return { success: true, username: check.clean };
}

function releaseUsernameBySocket(socketId) {
  for (const [name, id] of activeUsernames.entries()) {
    if (id === socketId) {
      activeUsernames.delete(name);
      break;
    }
  }
}

module.exports = {
  generateUniqueUsername,
  isUsernameAvailable,
  claimUsername,
  releaseUsernameBySocket,
  sanitizeUsername
};