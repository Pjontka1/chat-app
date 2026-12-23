import styles from "./MyRoomList.module.css";

function MyRoomList({
  myRooms,
  roomsLoading,
  roomsError,
  setSelectedRoomId,
  selectedRoomId,
}) {
  return (
    <div>
      <h2 className={styles.listHeader}>My rooms</h2>

      <ul className={styles.myRooms}>
        {roomsLoading ? (
          <li>Loading rooms...</li>
        ) : roomsError ? (
          <li>{roomsError.message}</li>
        ) : myRooms.length === 0 ? (
          <li>You are not a member of any room</li>
        ) : (
          myRooms.map((room) => (
            <li key={room.id}>
              <button
                className={
                  room.id === selectedRoomId
                    ? styles.selected
                    : styles.roomButton
                }
                onClick={() => setSelectedRoomId(room.id)}
              >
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
