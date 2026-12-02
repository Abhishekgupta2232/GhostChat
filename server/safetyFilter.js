const BAD_WORDS = [
  "fuck", "fucking", "shit",  "asshole", "bastard",
  "cunt", "slut", "whore", "nigger", "faggot", "retard", "rape",
  "madarchod", "bhenchod", "bhosdike", "randi", "gandu", "harami", "kamina"
];

const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|net|org|in|io|co|xyz|me|gg|t\.me|wa\.me)\b)/i;

// Ephemeral rate limit tracker: socket.id -> array of timestamps
const messageTimestamps = new Map();

function checkRateLimit(socketId) {
  const now = Date.now();
  const windowMs = 5000; // 5 seconds
  const maxMsgs = 6; // Max 6 messages per 5 seconds

  const timestamps = (messageTimestamps.get(socketId) || []).filter(
    (ts) => now - ts < windowMs
  );

  if (timestamps.length >= maxMsgs) {
    return false;
  }

  timestamps.push(now);
  messageTimestamps.set(socketId, timestamps);
  return true;
}

function filterMessage(text, messageCountInRoom) {
  if (typeof text !== "string") {
    return { allowed: false, reason: "Invalid message format." };
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return { allowed: false, reason: "Empty message." };
  }

  if (trimmed.length > 1000) {
    return { allowed: false, reason: "Message too long (max 1000 characters)." };
  }

  // Link Guard: Block links/handles in the first 3 messages to prevent bot spam
  if (messageCountInRoom < 3 && URL_REGEX.test(trimmed)) {
    return {
      allowed: false,
      reason: "Links are blocked in the first 3 messages to prevent spam."
    };
  }

  // Mask profanity cleanly
  let cleanText = trimmed;
  for (const word of BAD_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    cleanText = cleanText.replace(regex, (match) => "*".repeat(match.length));
  }

  return { allowed: true, text: cleanText };
}

function clearRateLimit(socketId) {
  messageTimestamps.delete(socketId);
}

module.exports = {
  checkRateLimit,
  filterMessage,
  clearRateLimit
};