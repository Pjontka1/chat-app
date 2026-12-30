import styles from "./TypingIndicator.module.css";

function TypingIndicator({ users }) {
  return (
    <div className={styles.body}>
      {users?.length > 0 &&
        (users.length === 1 ? (
          <span>{users?.[0].username} is typing...</span>
        ) : (
          <span>
            {users.map((user) => user?.username).join(", ")} are typing...
          </span>
        ))}
    </div>
  );
}
export default TypingIndicator;
