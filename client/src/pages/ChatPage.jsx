import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
import { useEffect, useState, useRef } from "react";
import * as roomsApi from "../api/rooms.js";
import Header from "../components/headers/Header.jsx";
import MessagePanel from "../components/messages/MessagePanel.jsx";
import CreateRoomForm from "../components/rooms/CreateRoomForm.jsx";
import MyRoomList from "../components/rooms/MyRoomList.jsx";
import PublicRoomList from "../components/rooms/PublicRoomList.jsx";
import ChatLayout from "../components/layout/ChatLayout.jsx";
import OnlineUsers from "../components/presence/OnlineUsers.jsx";
import { useSocket } from "../context/SocketContext.jsx";

function mergeMessages(current, incoming) {
  const fresh = incoming.filter((msg) => !current.some((m) => m.id === msg.id));
  const newTable = [...current, ...fresh];
  newTable.sort((a, b) => {
    const isANumber = typeof a.id === "number";
    const isBNumber = typeof b.id === "number";

    if (!isANumber && !isBNumber) {
      return 0;
    } else if (!isANumber) {
      return 1;
    } else if (!isBNumber) {
      return -1;
    }
    return new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id;
  });

  return newTable;
}
function createTempMessage(roomId, content, user) {
  return {
    id: `temp-${Date.now()}`,
    roomId,
    content,
    createdAt: new Date().toISOString(),
    user: { id: user.id, username: user.username },
    status: "sending",
  };
}
function ChatPage() {
  const auth = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loggingOutError, setLoggingOutError] = useState(null);
  const user = auth.user;
  const isDisabled = isLoggingOut;
  const [myRooms, setMyRooms] = useState([]);
  const [publicRooms, setPublicRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState(null);
  const [createForm, setCreateForm] = useState({
    name: "",
    isPrivate: false,
  });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [joiningRoomId, setJoiningRoomId] = useState(null);
  const [joinError, setJoinError] = useState(null);
  const [hasMore, setHasMore] = useState(null);
  const { socket } = useSocket();
  const currentSelectedRoomId = useRef(selectedRoomId);
  const loadingOlderRef = useRef(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const lastTypingTimeRef = useRef(0);
  const typingTimeoutRef = useRef(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimersRef = useRef(new Map());
  const messagesRef = useRef([]);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [olderError, setOlderError] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const unreadKey = `unread:${user?.id}`;
  const [unreadCounts, setUnreadCounts] = useState(() => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(unreadKey));
      const isObject =
        parsed && typeof parsed === "object" && !Array.isArray(parsed);
      return isObject ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(unreadKey, JSON.stringify(unreadCounts));
    } catch (err) {
      console.error(err);
    }
  }, [unreadKey, unreadCounts]);

  // Join room handler
  const handleJoin = async (roomId) => {
    setJoinError(null);

    setJoiningRoomId(roomId);

    try {
      const joinedRoom = await roomsApi.join(roomId);
      setSelectedRoomId(joinedRoom.id);

      const rooms = await roomsApi.list();
      setMyRooms(rooms.myRooms);
      setPublicRooms(rooms.publicRooms);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        try {
          const rooms = await roomsApi.list();
          setMyRooms(rooms.myRooms);
          setPublicRooms(rooms.publicRooms);
          selectRoom(roomId);
          return;
        } catch {
          setJoinError({ message: "Connection Error!", errors: null });
        }
      } else if (err instanceof ApiError) {
        setJoinError({ message: err.message, errors: err.errors });
      } else setJoinError({ message: "Connection Error!", errors: null });
    } finally {
      setJoiningRoomId(null);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLoggingOutError(null);

    try {
      await auth.logout();
      sessionStorage.removeItem(unreadKey);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoggingOutError({ message: err.message, errors: err.errors });
      } else setLoggingOutError({ message: "Connection Error!", errors: null });
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Create room form handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    setCreateError(null);

    try {
      const newRoom = await roomsApi.create(createForm);
      setSelectedRoomId(newRoom.id);
      const rooms = await roomsApi.list();
      setMyRooms(rooms.myRooms);
      setPublicRooms(rooms.publicRooms);
      setCreateForm({
        name: "",
        isPrivate: false,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setCreateError({ message: err.message, errors: err.errors });
      } else setCreateError({ message: "Connection error!", errors: null });
    } finally {
      setIsCreating(false);
    }
  };

  // Room change handler
  useEffect(() => {
    function roomChange() {
      setNewMessage("");
      setOlderError(null);
      setSyncError(null);
      setLoadingOlder(false);
      currentSelectedRoomId.current = selectedRoomId;
    }
    roomChange();
  }, [selectedRoomId]);

  // Room list handler
  useEffect(() => {
    async function getRoomList() {
      try {
        const rooms = await roomsApi.list();
        setMyRooms(rooms.myRooms);
        setPublicRooms(rooms.publicRooms);
      } catch (err) {
        if (err instanceof ApiError) {
          setRoomsError({ message: err.message, errors: err.errors });
        } else setRoomsError({ message: "Connection error!", errors: null });
      } finally {
        setRoomsLoading(false);
      }
    }
    getRoomList();
  }, []);

  // Message history handler
  useEffect(() => {
    let cancelled = false;

    async function getMessageHistory() {
      if (selectedRoomId === null) {
        setMessages([]);
        setMessagesError(null);
        setMessagesLoading(false);
        setHasMore(false);

        return;
      }
      setMessagesLoading(true);

      try {
        setMessages([]);
        setHasMore(false);
        setMessagesError(null);
        const history = await roomsApi.messages(selectedRoomId, { limit: 30 });
        if (!cancelled) {
          setHasMore(history.hasMore);
          setMessages((current) => [
            ...history.messages,
            ...current.filter(
              (msg) =>
                !history.messages.some(
                  (historyMsg) => historyMsg.id === msg.id,
                ),
            ),
          ]);
        }
      } catch (err) {
        if (!cancelled) {
          if (err instanceof ApiError) {
            setMessagesError({ message: err.message, errors: err.errors });
          } else
            setMessagesError({ message: "Connection error!", errors: null });
        }
      } finally {
        if (!cancelled) {
          setMessagesLoading(false);
        }
      }
    }
    getMessageHistory();
    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  // Join room socket handler
  useEffect(() => {
    if (selectedRoomId === null) {
      return;
    }
    async function catchup(afterId) {
      try {
        if (!afterId) {
          const data = await roomsApi.messages(selectedRoomId, { limit: 30 });
          if (selectedRoomId !== currentSelectedRoomId.current) {
            return;
          }
          setMessages((current) => mergeMessages(current, data.messages));
          return;
        }

        while (true) {
          const data = await roomsApi.messages(selectedRoomId, {
            after: afterId,
            limit: 30,
          });
          if (selectedRoomId !== currentSelectedRoomId.current) {
            return;
          }
          setMessages((current) => mergeMessages(current, data.messages));
          if (!data.hasMore) {
            return;
          }
          afterId = data.messages[data.messages.length - 1].id;
        }
      } catch (err) {
        console.error(err);
        setSyncError("Failed to sync messages");
      }
    }

    function joinRoom(onJoined) {
      socket.emit("joinRoom", selectedRoomId, (response) => {
        if (!response?.ok) {
          console.error("Failed to join the room", response?.message);
          setSyncError("Failed to join the room");
          return;
        }
        onJoined?.();
        setSyncError(null);
      });
    }
    function handleReconnect() {
      const lastId = messagesRef.current.findLast(
        (m) => typeof m.id === "number",
      )?.id;
      joinRoom(() => catchup(lastId));
    }
    if (socket.connected) {
      joinRoom();
    }
    socket.on("connect", handleReconnect);

    function cleanup() {
      socket.off("connect", handleReconnect);
    }
    return cleanup;
  }, [selectedRoomId, socket]);

  // New message handler
  useEffect(() => {
    if (selectedRoomId === null) {
      return;
    }
    function handleNewMessage(message) {
      if (message.roomId !== selectedRoomId) {
        return;
      } else setMessages((current) => mergeMessages(current, [message]));
    }
    function cleanup() {
      socket.off("newMessage", handleNewMessage);
    }
    socket.on("newMessage", handleNewMessage);
    return cleanup;
  }, [socket, selectedRoomId]);

  const room = myRooms.find((room) => room.id === selectedRoomId);

  // Send Message handler
  const handleSendMessage = () => {
    const content = newMessage.trim();
    if (content === "" || selectedRoomId === null) {
      return;
    }
    const temp = createTempMessage(selectedRoomId, content, user);

    setMessages((current) => [...current, temp]);
    setNewMessage("");
    stopTyping(selectedRoomId);
    deliver(temp);
  };

  // Loading older messages

  async function loadOlderMessages() {
    if (selectedRoomId === null) {
      return;
    }
    if (!hasMore) {
      return;
    }
    if (messages.length === 0) {
      return;
    }
    if (messagesLoading) {
      return;
    }
    if (loadingOlderRef.current) {
      return;
    }
    const roomId = selectedRoomId;
    const beforeId = messages.find((m) => typeof m.id === "number")?.id;
    if (!beforeId) {
      return;
    }
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    setOlderError(null);
    try {
      const data = await roomsApi.messages(roomId, {
        before: beforeId,
        limit: 30,
      });
      if (roomId === currentSelectedRoomId.current) {
        setHasMore(data.hasMore);
        setMessages((current) => [
          ...data.messages,
          ...current.filter(
            (msg) =>
              !data.messages.some((historyMsg) => historyMsg.id === msg.id),
          ),
        ]);
      }
    } catch (err) {
      console.error(err);
      if (roomId === currentSelectedRoomId.current) {
        setOlderError("Could not load older messages");
      }
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  }

  // OnlineUsers effect
  useEffect(() => {
    function handleUserOnline(user) {
      setOnlineUsers((prev) =>
        prev.some((u) => u.id === user.id) ? prev : [...prev, user],
      );
    }
    function handleUserOffline(user) {
      setOnlineUsers((prev) => prev.filter((u) => u.id !== user.id));
    }
    function fetchOnlineUsers() {
      socket.emit("getOnlineUsers", (response) => {
        if (response?.ok && Array.isArray(response.onlineUsers)) {
          setOnlineUsers(response.onlineUsers);
        }
      });
    }

    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);
    socket.on("connect", fetchOnlineUsers);

    if (socket.connected) {
      fetchOnlineUsers();
    }
    function cleanup() {
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
      socket.off("connect", fetchOnlineUsers);
    }
    return cleanup;
  }, [socket]);

  function stopTyping(roomId) {
    if (lastTypingTimeRef.current === 0) {
      return;
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = null;
    lastTypingTimeRef.current = 0;
    socket.emit("stopTyping", roomId);
  }
  function handleMessageChange(value) {
    if (!selectedRoomId) return;
    setNewMessage(value);
    if (value.trim() === "") {
      return stopTyping(selectedRoomId);
    }
    if (Date.now() - lastTypingTimeRef.current >= 2000) {
      socket.emit("typing", selectedRoomId);
      lastTypingTimeRef.current = Date.now();
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(
      () => stopTyping(selectedRoomId),
      2000,
    );
  }

  useEffect(() => {
    function cleanup() {
      if (lastTypingTimeRef.current === 0) {
        return;
      }
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
      lastTypingTimeRef.current = 0;
      socket.emit("stopTyping", selectedRoomId);
    }
    return cleanup;
  }, [selectedRoomId, socket]);

  useEffect(() => {
    const timers = typingTimersRef.current;
    function removeUser(userId) {
      clearTimeout(timers.get(userId));
      timers.delete(userId);
      setTypingUsers((prev) => prev.filter((u) => u?.id !== userId));
    }
    function handleTyping({ roomId, userId, username }) {
      if (roomId !== selectedRoomId) {
        return;
      }
      if (userId === user?.id) {
        return;
      }
      setTypingUsers((prev) =>
        prev.some((u) => u?.id === userId)
          ? prev
          : [...prev, { id: userId, username: username }],
      );
      clearTimeout(timers.get(userId));
      timers.set(
        userId,
        setTimeout(() => removeUser(userId), 4000),
      );
    }
    function handleStopTyping({ roomId, userId }) {
      if (roomId !== selectedRoomId) {
        return;
      }
      if (userId === user?.id) {
        return;
      }
      removeUser(userId);
    }
    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    function cleanup() {
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
      setTypingUsers([]);
    }
    return cleanup;
  }, [selectedRoomId, socket, user?.id]);

  useEffect(() => {
    function countUnread(message) {
      if (message.user.id === user?.id) {
        return;
      }
      if (message.roomId === selectedRoomId) {
        return;
      }
      setUnreadCounts((prev) => ({
        ...prev,
        [message.roomId]: (prev[message.roomId] ?? 0) + 1,
      }));
    }
    socket.on("newMessage", countUnread);
    function cleanup() {
      socket.off("newMessage", countUnread);
    }
    return cleanup;
  }, [socket, selectedRoomId, user?.id]);

  function selectRoom(roomId) {
    setSelectedRoomId(roomId);
    setUnreadCounts((prev) => ({ ...prev, [roomId]: 0 }));
  }

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  function deliver(temp) {
    socket
      .timeout(10000)
      .emit(
        "sendMessage",
        { roomId: temp.roomId, content: temp.content },
        (err, ack) => {
          if (temp.roomId !== currentSelectedRoomId.current) {
            return;
          }
          if (err || !ack?.ok || !ack?.savedMessage) {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === temp.id
                  ? {
                      ...msg,
                      status: "failed",
                      error: ack?.message || "Failed to send",
                    }
                  : msg,
              ),
            );
            return;
          }
          setMessages((prev) => {
            const cleaned = prev.filter(
              (msg) => msg.id !== temp.id && msg.id !== ack.savedMessage?.id,
            );
            return mergeMessages(cleaned, [
              { ...ack.savedMessage, status: "sent" },
            ]);
          });
        },
      );
  }
  function retry(msg) {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id ? { ...m, status: "sending", error: null } : m,
      ),
    );
    deliver(msg);
  }

  return (
    <ChatLayout
      header={
        <Header
          isDisabled={isDisabled}
          loggingOutError={loggingOutError}
          user={user}
          handleLogout={handleLogout}
        />
      }
      sidebar={
        <>
          <OnlineUsers users={onlineUsers} />
          <MyRoomList
            myRooms={myRooms}
            roomsLoading={roomsLoading}
            roomsError={roomsError}
            setSelectedRoomId={selectRoom}
            selectedRoomId={selectedRoomId}
            unreadCounts={unreadCounts}
          />

          <PublicRoomList
            joinError={joinError}
            roomsLoading={roomsLoading}
            roomsError={roomsError}
            joiningRoomId={joiningRoomId}
            publicRooms={publicRooms}
            onJoin={handleJoin}
          />
          <CreateRoomForm
            createForm={createForm}
            createError={createError}
            isCreating={isCreating}
            onNameChange={(e) =>
              setCreateForm({ ...createForm, name: e.target.value })
            }
            onPrivateChange={(e) =>
              setCreateForm({ ...createForm, isPrivate: e.target.checked })
            }
            onSubmit={handleSubmit}
          />
        </>
      }
      main={
        <>
          <MessagePanel
            selectedRoomId={selectedRoomId}
            messages={messages}
            messagesLoading={messagesLoading}
            messagesError={messagesError}
            roomName={room?.name}
            onRetry={retry}
            onSubmit={handleSendMessage}
            onChange={(e) => handleMessageChange(e.target.value)}
            value={newMessage}
            onLoadOlder={loadOlderMessages}
            typingUsers={typingUsers}
            loadingOlder={loadingOlder}
            olderError={olderError}
            syncError={syncError}
          />
        </>
      }
    />
  );
}
export default ChatPage;
