import styles from "./MessageItem.module.css";
const MESSAGE_STATUS = {
  sending: "Sending...",
  sent: "Sent",
  failed: "Failed",
};
function MessageItem({ message, onRetry }) {
  return (
    <li className={styles.messagesItem}>
      <span className={styles.author}>
        {message.user ? message.user.username : "Unknown"}:
      </span>
      <span className={styles.content}>{message.content}</span>
      {message.status && (
        <span className={styles[`status-${message.status}`]}>
          {MESSAGE_STATUS[message.status]}
          {message.error && `: ${message.error}`}
        </span>
      )}
      {message.status === "failed" && (
        <button className={styles.retryButton} onClick={() => onRetry(message)}>
          Retry
        </button>
      )}
    </li>
  );
}
export default MessageItem;
