import styles from "./MessageItem.module.css";

function MessageItem({ message }) {
  return (
    <li className={styles.messagesItem}>
      <span className={styles.author}>
        {message.user ? message.user.username : "Unknown"}:
      </span>
      <span className={styles.content}>{message.content}</span>
    </li>
  );
}
export default MessageItem;
