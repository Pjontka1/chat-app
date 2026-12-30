import styles from "./OnlineUsers.module.css";
function OnlineUsers({ users }) {
  return (
    <div className={styles.body}>
      <h2 className={styles.listHeader}>Online users</h2>
      <ul className={styles.onlineUsers}>
        {users.length === 0 ? (
          <li>Currently no online users</li>
        ) : (
          users.map((user) => (
            <li className={styles.onlineUsersItem} key={user.id}>
              {user.username}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
export default OnlineUsers;
