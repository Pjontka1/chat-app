import styles from "./MyRoomList.module.css";

function MyRoomList({
  myRooms,
  roomsLoading,
  roomsError,
  setSelectedRoomId,
  selectedRoomId,
  unreadCounts,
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
            <li className={styles.myRoomsItem} key={room.id}>
              <button
                className={
                  room.id === selectedRoomId
                    ? styles.selected
                    : styles.roomButton
                }
                onClick={() => setSelectedRoomId(room.id)}
              >
                {room.name}
                {unreadCounts?.[room.id] > 0 && (
                  <span
                    title={`${unreadCounts[room.id]} unread ${
                      unreadCounts[room.id] === 1 ? "message" : "messages"
                    }`}
                    className={styles.badge}
                  >
                    {unreadCounts[room.id]}
                  </span>
                )}
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
export default MyRoomList;
