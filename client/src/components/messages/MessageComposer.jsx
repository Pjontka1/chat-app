import styles from "./MessageComposer.module.css";
import { useEffect, useRef } from "react";
function MessageComposer({ value, onChange, onSubmit, isSending, sendError }) {
  const inputRef = useRef(null);
  const wasSendingRef = useRef(false);

  useEffect(() => {
    if (wasSendingRef.current && !isSending) {
      inputRef.current?.focus();
    }
    wasSendingRef.current = isSending;
  }, [isSending]);
  return (
    <div className={styles.body}>
      {sendError && <p className={styles.error}>{sendError?.message}</p>}

      <form
        className={styles.messageForm}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="message">Message</label>

        <input
          ref={inputRef}
          className={styles.input}
          value={value}
          type={"text"}
          disabled={isSending}
          id="message"
          name="message"
          onChange={onChange}
        />
        <button
          className={styles.createButton}
          type="submit"
          disabled={isSending}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
export default MessageComposer;
