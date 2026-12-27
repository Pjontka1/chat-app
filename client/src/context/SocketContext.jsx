import { createContext, useContext, useEffect } from "react";
import { socket } from "../socket/client.js";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext(null);

function SocketProvider({ children }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    function controlConnection() {
      if (loading) {
        return;
      }

      if (user) {
        socket.connect();
      } else {
        socket.disconnect();
      }
    }
    function cleanup() {
      socket.disconnect();
    }
    controlConnection();
    return cleanup;
  }, [user, loading]);
  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}
function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error("useSocket must be used within SocketProvider");
  }
  return ctx;
}
export { SocketProvider, useSocket };
