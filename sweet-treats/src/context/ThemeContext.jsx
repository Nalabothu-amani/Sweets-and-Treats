import { createContext, useContext, useEffect, useState } from "react";
import { load, save } from "../utils/storage";

const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

// saved choice first, otherwise follow the phone / computer setting
const initialTheme = () => {
  const saved = load("st_theme", null);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  // data-theme drives our own dark styles, data-bs-theme switches Bootstrap (forms, tables...)
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [theme]);

  const toggle = () => {
    const root = document.documentElement;
    root.classList.add("theme-anim"); // smooth colour fade for half a second
    setTimeout(() => root.classList.remove("theme-anim"), 500);
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      save("st_theme", next);
      return next;
    });
  };

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
