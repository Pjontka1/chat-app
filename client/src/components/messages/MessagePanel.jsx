import MessageItem from "./MessageItem.jsx";

function MessagePanel({
  selectedRoomId,
  messages,
  messagesLoading,
  messagesError,
}) {
  return (
    <ul className="messages-list">
      {selectedRoomId === null ? (
        <li>Select a room</li>
      ) : messagesLoading ? (
        <li>Loading messages...</li>
      ) : messagesError ? (
        <li>{messagesError.message}</li>
      ) : messages.length === 0 ? (
        <li>No messages yet</li>
      ) : (
        messages.map((message) => (
          <MessageItem key={message.id} message={message} />
        ))
      )}
    </ul>
  );
}
export default MessagePanel;
