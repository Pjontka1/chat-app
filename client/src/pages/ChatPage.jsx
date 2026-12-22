import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
import { useEffect, useState } from "react";
import * as roomsApi from "../api/rooms.js";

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
          setMessages(history);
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

  return (
    <section id="center">
      <p>{loggingOutError?.message}</p>

      <h1>Hello {user.username}!</h1>
      <button disabled={isDisabled} onClick={handleLogout}>
        {isDisabled ? "Logging out..." : "Logout"}
      </button>
      <aside className="sidebar">
        <div>
          <h2>Create room</h2>
          <p>{createError?.message}</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="room-name">Room name</label>
            <input
              className="input"
              value={createForm.name}
              type={"text"}
              id="room-name"
              name="name"
              onChange={(e) =>
                setCreateForm({ ...createForm, name: e.target.value })
              }
            />
            <p>{createError?.errors?.name?.[0]}</p>
            <label htmlFor="room-isPrivate">Private</label>
            <input
              type="checkbox"
              id="room-isPrivate"
              checked={createForm.isPrivate}
              onChange={(e) =>
                setCreateForm({ ...createForm, isPrivate: e.target.checked })
              }
            ></input>
            <button type="submit" disabled={isCreating}>
              {isCreating ? "Creating..." : "Create room"}
            </button>
          </form>
          <h2>My rooms</h2>
          <ul className="myRooms">
            {roomsLoading ? (
              <li>Loading rooms...</li>
            ) : roomsError ? (
              <li>{roomsError.message}</li>
            ) : myRooms.length === 0 ? (
              <li>You are not a member of any room</li>
            ) : (
              myRooms.map((room) => (
                <li className="myRooms-item" key={room.id}>
                  <button onClick={() => setSelectedRoomId(room.id)}>
                    {room.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
        <h2>Public rooms</h2>
        <p>{joinError?.message}</p>

        <ul className="publicRooms">
          {roomsLoading ? (
            <li>Loading rooms...</li>
          ) : roomsError ? (
            <li>{roomsError.message}</li>
          ) : publicRooms.length === 0 ? (
            <li>No public rooms to join</li>
          ) : (
            publicRooms.map((room) => (
              <li className="publicRooms-item" key={room.id}>
                {room.name}
                <button
                  onClick={() => handleJoin(room.id)}
                  disabled={joiningRoomId === room.id}
                >
                  {joiningRoomId === room.id ? "Joining..." : "Join"}
                </button>
              </li>
            ))
          )}
        </ul>
      </aside>
      <main className="main-panel">
        <ul className="messages-list">
          {selectedRoomId === null ? (
            <li>Select a room</li>
          ) : messagesLoading ? (
            <li>Loading messages...</li>
          ) : messagesError ? (
            <li>{messagesError.message}</li>
          ) : messages.length === 0 ? (
            <li>No messages yet</li>
          ) : (
            messages.map((message) => (
              <li className="messages-item" key={message.id}>
                {message.user ? message.user.username : "Unknown"}:{" "}
                {message.content}
              </li>
            ))
          )}
        </ul>
      </main>
    </section>
  );
}
export default ChatPage;
