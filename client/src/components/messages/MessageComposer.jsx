import styles from "./MessageComposer.module.css";
import { useRef } from "react";
function MessageComposer({ value, onChange, onSubmit }) {
  const inputRef = useRef(null);

  return (
    <div className={styles.body}>
      <form
        className={styles.messageForm}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
          inputRef.current?.focus();
        }}
      >
        <label className={styles.label} htmlFor="message">
          Message
        </label>

        <input
          ref={inputRef}
          className={styles.input}
          value={value}
          placeholder="Type your message..."
          type={"text"}
          id="message"
          name="message"
          onChange={onChange}
        />
        <button className={styles.createButton} type="submit">
          Send
        </button>
      </form>
    </div>
  );
}
export default MessageComposer;
