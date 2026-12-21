import { useAuth } from "../context/AuthContext.jsx";
import ApiError from "../api/ApiError.js";
import { useState } from "react";

function ChatPage() {
  const auth = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState(null);
  const user = auth.user;
  const isDisabled = isLoggingOut;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setError(null);

    try {
      await auth.logout();
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ message: err.message, errors: err.errors });
      } else setError({ message: "Connection error!", errors: null });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <section id="center">
      <p>{error?.message}</p>

      <h1>Hello {user.username}!</h1>
      <button disabled={isDisabled} onClick={handleLogout}>
        {isDisabled ? "Logging out..." : "Logout"}
      </button>
    </section>
  );
}
export default ChatPage;
