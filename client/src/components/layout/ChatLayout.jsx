function ChatLayout({ header, sidebar, main }) {
  return (
    <div>
      <section className="logout-section">{header}</section>
      <aside className="sidebar">{sidebar}</aside>
      <main className="main-panel">{main}</main>
    </div>
  );
}

export default ChatLayout;
