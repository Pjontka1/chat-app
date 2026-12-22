function CreateRoomForm({
  createForm,
  createError,
  isCreating,
  onNameChange,
  onPrivateChange,
  onSubmit,
}) {
  return (
    <div>
      <h2>Create room</h2>
      <p>{createError?.message}</p>
      <form onSubmit={onSubmit}>
        <label htmlFor="room-name">Room name</label>
        <input
          className="input"
          value={createForm.name}
          type={"text"}
          id="room-name"
          name="name"
          onChange={onNameChange}
        />
        <p>{createError?.errors?.name?.[0]}</p>
        <label htmlFor="room-isPrivate">Private</label>
        <input
          type="checkbox"
          id="room-isPrivate"
          checked={createForm.isPrivate}
          onChange={onPrivateChange}
        ></input>
        <button type="submit" disabled={isCreating}>
          {isCreating ? "Creating..." : "Create room"}
        </button>
      </form>
    </div>
  );
}
export default CreateRoomForm;
