import { createContext, useContext, useEffect, useState } from "react";
import { socket } from "../socket/client.js";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext(null);

function SocketProvider({ children }) {
  const { user, loading } = useAuth();

  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    function handleConnect() {
      setStatus("connected");
    }
    function handleDisconnect() {
      if (!socket.active) {
        setStatus("disconnected");
      } else setStatus("connecting");
    }
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleDisconnect);
    function cleanup() {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleDisconnect);
    }
    return cleanup;
  }, []);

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
    <SocketContext.Provider value={{ socket, status }}>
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
