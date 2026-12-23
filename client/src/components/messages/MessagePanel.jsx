import MessageItem from "./MessageItem.jsx";
import styles from "./MessagePanel.module.css";

function MessagePanel({
  selectedRoomId,
  messages,
  messagesLoading,
  messagesError,
}) {
  return (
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
  );
}
export default MessagePanel;
