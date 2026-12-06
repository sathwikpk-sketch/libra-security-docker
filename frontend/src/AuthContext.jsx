import { createContext, useContext, useEffect, useState } from "react";
import client, { clearAuthToken, setAuthToken } from "./api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The bearer token is intentionally memory-only; after a reload, sign in again.
    clearAuthToken();
    setUser(null);
    setLoading(false);
  }, []);

  async function login(email, password) {
    const response = await client.post("/auth/login", { email, password });
    setAuthToken(response.data.token);
    setUser(response.data.user);
  }

  async function register(name, email, password) {
    const response = await client.post("/auth/register", { name, email, password });
    setAuthToken(response.data.token);
    setUser(response.data.user);
  }

  function logout() {
    clearAuthToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
