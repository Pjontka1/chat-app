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
import { useSocket } from "../context/SocketContext.jsx";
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
  const [sendError, setSendError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const { socket } = useSocket();
  const currentSelectedRoomId = useRef(selectedRoomId);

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
        const rooms = await roomsApi.list();
        setMyRooms(rooms.myRooms);
        setPublicRooms(rooms.publicRooms);
        setSelectedRoomId(roomId);
        return;
      } else if (err instanceof ApiError) {
        setJoinError({ message: err.message, errors: err.errors });
      } else setJoinError({ message: "Connection Error!", errors: null });
    } finally {
      setJoiningRoomId(null);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLoggingOutError(null);

    try {
      await auth.logout();
    } catch (err) {
      if (err instanceof ApiError) {
        setLoggingOutError({ message: err.message, errors: err.errors });
      } else setLoggingOutError({ message: "Connection Error!", errors: null });
    } finally {
      setIsLoggingOut(false);
    }
  };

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

  useEffect(() => {
    function roomChange() {
      setSendError(null);
      setNewMessage("");
      currentSelectedRoomId.current = selectedRoomId;
    }
    roomChange();
  }, [selectedRoomId]);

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
  useEffect(() => {
    let cancelled = false;

    async function getMessageHistory() {
      if (selectedRoomId === null) {
        setMessages([]);
        setMessagesError(null);
        setMessagesLoading(false);

        return;
      }
      setMessagesLoading(true);

      try {
        setMessages([]);
        setMessagesError(null);
        const history = await roomsApi.messages(selectedRoomId);
        if (!cancelled) {
          setMessages(history.messages);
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

  useEffect(() => {
    if (selectedRoomId === null) {
      return;
    }
    function joinRoom() {
      socket.emit("joinRoom", selectedRoomId, (callback) => {
        console.log(callback);
      });
    }
    if (socket.connected) {
      joinRoom();
    }
    function cleanup() {
      socket.off("connect", joinRoom);
    }
    socket.on("connect", joinRoom);
    return cleanup;
  }, [selectedRoomId, socket]);

  useEffect(() => {
    if (selectedRoomId === null) {
      return;
    }
    function handleNewMessage(message) {
      if (message.roomId !== selectedRoomId) {
        return;
      } else
        setMessages((current) => {
          if (current.some((text) => text.id === message.id)) {
            return current;
          } else {
            return [...current, message];
          }
        });
    }
    function cleanup() {
      socket.off("newMessage", handleNewMessage);
    }
    socket.on("newMessage", handleNewMessage);
    return cleanup;
  }, [socket, selectedRoomId]);

  const room = myRooms.find((room) => room.id === selectedRoomId);

  const handleSendMessage = () => {
    if (isSending) {
      return;
    }
    if (newMessage.trim() === "") {
      return;
    }
    const roomId = currentSelectedRoomId.current;
    setSendError(null);
    setIsSending(true);
    socket.emit(
      "sendMessage",
      { roomId: selectedRoomId, content: newMessage },
      (ack) => {
        if (ack.ok) {
          setIsSending(false);
          if (roomId === currentSelectedRoomId.current) {
            setNewMessage("");
            setSendError(null);
          }
        } else {
          setIsSending(false);
          if (roomId === currentSelectedRoomId.current) {
            setSendError({ message: ack.message });
          }
        }
      },
    );
  };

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
          <MyRoomList
            myRooms={myRooms}
            roomsLoading={roomsLoading}
            roomsError={roomsError}
            setSelectedRoomId={setSelectedRoomId}
            selectedRoomId={selectedRoomId}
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
            onSubmit={handleSendMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            value={newMessage}
            isSending={isSending}
            sendError={sendError}
          />
        </>
      }
    />
  );
}
export default ChatPage;
