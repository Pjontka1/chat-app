import MessageItem from "./MessageItem.jsx";
import styles from "./MessagePanel.module.css";

function MessagePanel({
  selectedRoomId,
  messages,
  messagesLoading,
  messagesError,
  roomName,
}) {
  return (
    <div className={styles.outer}>
      {roomName && <h1 className={styles.header}>{roomName}</h1>}
      <ul className={styles.messages}>
        {selectedRoomId === null ? (
          <li className={styles.sign}>Select a room</li>
        ) : messagesLoading ? (
          <li className={styles.sign}>Loading messages...</li>
        ) : messagesError ? (
          <li className={styles.error}>{messagesError.message}</li>
        ) : messages.length === 0 ? (
          <li className={styles.sign}>No messages yet</li>
        ) : (
          messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))
        )}
      </ul>
    </div>
  );
}
export default MessagePanel;
