function MyRoomList({ myRooms, roomsLoading, roomsError, setSelectedRoomId }) {
  return (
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
  );
}
export default MyRoomList;
