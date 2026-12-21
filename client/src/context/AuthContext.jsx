import { createContext, useEffect, useContext, useState } from "react";
import * as authApi from "../api/auth.js";
import ApiError from "../api/ApiError.js";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getUser() {
      try {
        const data = await authApi.getMe();
        setUser(data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setUser(null);
        } else console.error(err);
      } finally {
        setLoading(false);
      }
    }
    getUser();
  }, []);

  async function login(credentials) {
    const data = await authApi.login(credentials);
    setUser(data);
  }

  async function register(credentials) {
    await authApi.register(credentials);
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
export { AuthProvider, useAuth };
