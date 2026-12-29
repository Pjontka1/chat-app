import MessageItem from "./MessageItem.jsx";
import MessageComposer from "./MessageComposer.jsx";
import styles from "./MessagePanel.module.css";
import { useEffect, useRef } from "react";

function MessagePanel({
  selectedRoomId,
  messages,
  messagesLoading,
  messagesError,
  roomName,
  onSubmit,
  onChange,
  value,
  isSending,
  sendError,
  onLoadOlder,
}) {
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className={styles.outer}>
      {roomName && <h1 className={styles.header}>{roomName}</h1>}
      <ul
        onScroll={(e) => {
          if (e.currentTarget.scrollTop < 50) {
            onLoadOlder();
          }
        }}
        ref={listRef}
        className={styles.messages}
      >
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
      {selectedRoomId !== null && (
        <MessageComposer
          onChange={onChange}
          value={value}
          onSubmit={onSubmit}
          isSending={isSending}
          sendError={sendError}
        />
      )}
    </div>
  );
}
export default MessagePanel;
