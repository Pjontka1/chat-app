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

  return (
    <section id="center">
      <p>{loggingOutError?.message}</p>

      <h1>Hello {user.username}!</h1>
      <button disabled={isDisabled} onClick={handleLogout}>
        {isDisabled ? "Logging out..." : "Logout"}
      </button>
      <aside className="sidebar">
        <div>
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
              </li>
            ))
          )}
        </ul>
      </aside>
      <main className="main-panel">
        {selectedRoomId === null ? (
          <h2>Select a room</h2>
        ) : (
          <h2>{selectedRoomId}</h2>
        )}
      </main>
    </section>
  );
}
export default ChatPage;
