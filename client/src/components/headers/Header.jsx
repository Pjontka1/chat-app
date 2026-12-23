import styles from "./Header.module.css";

function Header({ loggingOutError, isDisabled, handleLogout, user }) {
  return (
    <>
      <h1>Chat</h1>
      <div className={styles.logout}>
        {loggingOutError && <p>{loggingOutError?.message}</p>}
        <span className={styles.username}>{user.username}</span>
        <button disabled={isDisabled} onClick={handleLogout}>
          {isDisabled ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );
}
export default Header;
