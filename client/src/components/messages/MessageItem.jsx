import styles from "./MessageItem.module.css";

function MessageItem({ message }) {
  return (
    <li className={styles.messagesItem}>
      <div className={styles.author}>
        {message.user ? message.user.username : "Unknown"}:
      </div>
      {message.content}
    </li>
  );
}
export default MessageItem;
