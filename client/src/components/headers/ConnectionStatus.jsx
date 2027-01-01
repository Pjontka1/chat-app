import styles from "./ConnectionStatus.module.css";

function ConnectionStatus({ status }) {
  const CONNECTION_STATUS = {
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
  };
  return (
    <div className={styles.body}>
      <span className={styles[`status-${status}`]}>
        {CONNECTION_STATUS[status]}
      </span>
    </div>
  );
}
export default ConnectionStatus;
