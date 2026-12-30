import MessageItem from "./MessageItem.jsx";
import MessageComposer from "./MessageComposer.jsx";
import styles from "./MessagePanel.module.css";
import { useLayoutEffect, useRef } from "react";
import TypingIndicator from "../presence/TypingIndicator.jsx";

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
  typingUsers,
}) {
  const listRef = useRef(null);
  const prevScrollHeightRef = useRef(null);
  const firstMessagePrevIdRef = useRef(null);
  const lastMessagePrevIdRef = useRef(null);
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul) {
      return;
    }
    if (messagesLoading) {
      prevScrollHeightRef.current = null;
      firstMessagePrevIdRef.current = null;
      lastMessagePrevIdRef.current = null;
      return;
    }
    const firstId = messages[0]?.id ?? null;
    const lastId = messages.at(-1)?.id ?? null;
    const scrollHeight = ul.scrollHeight;

    if (
      firstMessagePrevIdRef.current !== null &&
      firstId !== firstMessagePrevIdRef.current &&
      lastId === lastMessagePrevIdRef.current
    ) {
      const diff = scrollHeight - prevScrollHeightRef.current;
      ul.scrollTop += diff;
    } else {
      ul.scrollTop = ul.scrollHeight;
    }
    firstMessagePrevIdRef.current = firstId;
    lastMessagePrevIdRef.current = lastId;
    prevScrollHeightRef.current = scrollHeight;
  }, [messages, messagesLoading]);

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
        <>
          <TypingIndicator users={typingUsers} />
          <MessageComposer
            onChange={onChange}
            value={value}
            onSubmit={onSubmit}
            isSending={isSending}
            sendError={sendError}
          />
        </>
      )}
    </div>
  );
}
export default MessagePanel;
