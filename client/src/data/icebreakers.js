export const ICEBREAKERS = [
  "What's a movie or show you can rewatch 10 times without getting bored?",
  "If you could teleport anywhere in the world for 24 hours right now, where would you go?",
  "What's an unpopular opinion you secretly defend?",
  "Night owl or early bird — and what are you usually doing at 2 AM?",
  "What's the best song stuck in your head this week?",
  "If you could master any skill overnight without practicing, what would it be?",
  "What's the most spontaneous thing you've ever done?",
  "Tea, coffee, or something else to survive the day?",
  "If your life had a theme song playing whenever you entered a room, what would it be?",
  "What's a small everyday thing that instantly puts you in a good mood?",
  "Would you rather travel 100 years into the past or 100 years into the future?",
  "What's the best piece of advice a stranger or friend ever gave you?",
  "What hobby would you pick up if money and time didn't matter?",
  "What's a food combination you love that other people find weird?",
  "If you had to delete all apps on your phone except three, which ones stay?",
  "What's the most peaceful place you've ever visited?",
  "Do you believe everything happens for a reason, or do we just make our own luck?",
  "What's one goal you really want to crush before this year ends?",
  "If you could have dinner with any fictional character, who would it be?",
  "What's a memory from childhood that still makes you smile?"
];

export function getRandomIcebreaker(exclude = "") {
  const pool = ICEBREAKERS.filter((item) => item !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}