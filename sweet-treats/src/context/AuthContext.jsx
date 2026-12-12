import { createContext, useContext, useState } from "react";
import { load, save } from "../utils/storage";

// Demo admin account (change these before using anywhere real)
export const ADMIN = {
  email: "admin@sweettreats.com",
  password: "admin123",
  name: "Admin",
};

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // user = { name, email, role: "user" | "admin" } or null
  const [user, setUser] = useState(() => load("st_session", null));

  const getUsers = () => load("st_users", []);

  const startSession = (u) => {
    setUser(u);
    save("st_session", u);
  };

  const register = ({ name, email, password }) => {
    const mail = email.trim().toLowerCase();
    if (mail === ADMIN.email) return { ok: false, error: "This email is reserved." };
    const users = getUsers();
    if (users.some((u) => u.email === mail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    users.push({ name: name.trim(), email: mail, password, joined: new Date().toISOString() });
    save("st_users", users);
    startSession({ name: name.trim(), email: mail, role: "user" });
    return { ok: true };
  };

  const login = (email, password) => {
    const mail = email.trim().toLowerCase();
    // admin signs in on the same Login page (no separate public admin link)
    if (mail === ADMIN.email && password === ADMIN.password) {
      startSession({ name: ADMIN.name, email: ADMIN.email, role: "admin" });
      return { ok: true, role: "admin" };
    }
    const found = getUsers().find((u) => u.email === mail && u.password === password);
    if (!found) return { ok: false, error: "Wrong email or password." };
    startSession({ name: found.name, email: found.email, role: "user" });
    return { ok: true, role: "user" };
  };

  const adminLogin = (email, password) => {
    if (email.trim().toLowerCase() === ADMIN.email && password === ADMIN.password) {
      startSession({ name: ADMIN.name, email: ADMIN.email, role: "admin" });
      return { ok: true };
    }
    return { ok: false, error: "Invalid admin credentials." };
  };

  const logout = () => {
    setUser(null);
    save("st_session", null);
  };

  return (
    <AuthContext.Provider value={{ user, getUsers, register, login, adminLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
