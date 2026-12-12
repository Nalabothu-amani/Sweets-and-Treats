import { useTheme } from "../context/ThemeContext";

// Sun / moon switch for the navbar
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      className={"theme-toggle " + (dark ? "dark" : "")}
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      <span className="tt-stars">✦ ✦</span>
      <span className="tt-thumb">{dark ? "🌙" : "☀️"}</span>
    </button>
  );
}
