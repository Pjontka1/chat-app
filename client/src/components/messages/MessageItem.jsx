function MessageItem({ message }) {
  return (
    <li className="messages-item">
      {message.user ? message.user.username : "Unknown"}: {message.content}
    </li>
  );
}
export default MessageItem;
