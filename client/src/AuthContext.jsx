import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("eduvia_token")) {
      api("/auth/me").then(data => setUser(data.user)).catch(() => localStorage.removeItem("eduvia_token")).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);
  function login(data) {
    localStorage.setItem("eduvia_token", data.token);
    setUser(data.user);
  }
  function logout() {
    localStorage.removeItem("eduvia_token");
    setUser(null);
  }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
