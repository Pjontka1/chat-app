import styles from "./PublicRoomList.module.css";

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
      <h2 className={styles.listHeader}>Public rooms</h2>
      <p className={styles.joinError}>{joinError?.message}</p>

      <ul className={styles.publicRooms}>
        {roomsLoading ? (
          <li className={styles.roomStatus}>Loading rooms...</li>
        ) : roomsError ? (
          <li>{roomsError.message}</li>
        ) : publicRooms.length === 0 ? (
          <li className={styles.roomStatus}>No public rooms to join</li>
        ) : (
          publicRooms.map((room) => (
            <li className={styles.publicRoomItem} key={room.id}>
              {room.name}
              <button
                className={styles.joinButton}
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
