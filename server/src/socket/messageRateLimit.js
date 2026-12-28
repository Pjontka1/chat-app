const userMessageTimestamps = new Map();

const WINDOWS_MS = 5000;
const MAX_MESSAGES = 5;

export const canSend = (userId) => {
  const timeNow = Date.now();

  const timestamps = userMessageTimestamps.get(userId) ?? [];

  const recentTimestamps = timestamps.filter(
    (time) => timeNow - time < WINDOWS_MS,
  );
  if (recentTimestamps.length >= MAX_MESSAGES) {
    userMessageTimestamps.set(userId, recentTimestamps);
    return false;
  }
  recentTimestamps.push(timeNow);
  userMessageTimestamps.set(userId, recentTimestamps);
  return true;
};
