import styles from "./ChatLayout.module.css";
function ChatLayout({ header, sidebar, main }) {
  return (
    <div className={styles.chatLayout}>
      <section className={styles.logoutSection}>{header}</section>
      <div className={styles.chatBody}>
        <aside className={styles.sidebar}>{sidebar}</aside>
        <main className={styles.mainPanel}>{main}</main>
      </div>
    </div>
  );
}

export default ChatLayout;
