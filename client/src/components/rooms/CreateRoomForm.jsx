import styles from "./CreateRoomForm.module.css";
function CreateRoomForm({
  createForm,
  createError,
  isCreating,
  onNameChange,
  onPrivateChange,
  onSubmit,
}) {
  return (
    <div className={styles.outer}>
      <h2 className={styles.header}>Create room</h2>
      <p className={styles.error}>{createError?.message}</p>
      <form className={styles.createForm} onSubmit={onSubmit}>
        <label htmlFor="room-name">Room name</label>
        <input
          className={styles.input}
          value={createForm.name}
          type={"text"}
          id="room-name"
          name="name"
          onChange={onNameChange}
        />
        <p className={styles.error}>{createError?.errors?.name?.[0]}</p>
        <div className={styles.privateRow}>
          <label htmlFor="room-isPrivate">Private</label>
          <input
            type="checkbox"
            id="room-isPrivate"
            checked={createForm.isPrivate}
            onChange={onPrivateChange}
          />
        </div>
        <button
          className={styles.createButton}
          type="submit"
          disabled={isCreating}
        >
          {isCreating ? "Creating..." : "Create room"}
        </button>
      </form>
    </div>
  );
}
export default CreateRoomForm;
