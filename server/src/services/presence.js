const usersPresence = new Map();

export function addSocket(userId, username) {
  const user = usersPresence.get(userId);
  if (user) {
    user.count++;
    return false;
  }
  usersPresence.set(userId, { username: username, count: 1 });
  return true;
}

export function removeSocket(userId) {
  const user = usersPresence.get(userId);
  if (!user) {
    return false;
  }
  user.count--;
  if (user.count <= 0) {
    usersPresence.delete(userId);
    return true;
  }
  return false;
}
export function getOnlineUsers() {
  if (usersPresence.size === 0) {
    return [];
  }
  const usersPresenceArray = Array.from(usersPresence.entries());
  const onlineUsers = usersPresenceArray.map(([id, user]) => ({
    id,
    username: user.username,
  }));
  return onlineUsers;
}
