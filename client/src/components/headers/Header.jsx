import styles from "./Header.module.css";
import { useSocket } from "../../context/SocketContext.jsx";
import ConnectionStatus from "./ConnectionStatus.jsx";
function Header({ loggingOutError, isDisabled, handleLogout, user }) {
  const { status } = useSocket();
  return (
    <>
      <h1>Chat</h1>
      <div className={styles.logout}>
        {loggingOutError && <p>{loggingOutError?.message}</p>}
        <span className={styles.username}>{user.username}</span>
        <ConnectionStatus status={status} />
        <button disabled={isDisabled} onClick={handleLogout}>
          {isDisabled ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );
}
export default Header;
