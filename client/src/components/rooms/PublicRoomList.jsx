function PublicRoomList({
  joinError,
  roomsLoading,
  roomsError,
  publicRooms,
  joiningRoomId,
  onJoin,
}) {
  return (
    <div>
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
                onClick={() => onJoin(room.id)}
                disabled={joiningRoomId === room.id}
              >
                {joiningRoomId === room.id ? "Joining..." : "Join"}
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
export default PublicRoomList;
