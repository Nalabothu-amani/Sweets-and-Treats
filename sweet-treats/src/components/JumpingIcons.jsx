import { useMemo } from "react";

const ICONS = ["🍩", "🍰", "🧁", "🍫", "🍬", "🍭", "🍪", "🍨", "🎂", "🍮", "🍓", "🍒"];

// Small sweets that keep jumping in the background of every page.
// The layer is fixed, sits behind the content and ignores the mouse.
export default function JumpingIcons() {
  const items = useMemo(() => {
    const count = window.innerWidth < 600 ? 14 : 28;
    return Array.from({ length: count }, (_, i) => ({
      icon: ICONS[i % ICONS.length],
      left: 2 + Math.random() * 94,
      top: 6 + Math.random() * 84,
      size: 18 + Math.random() * 20,
      height: 30 + Math.random() * 70,
      dur: 2.4 + Math.random() * 2.8,
      delay: Math.random() * 4,
    }));
  }, []);

  return (
    <div className="jump-layer" aria-hidden="true">
      {items.map((it, i) => (
        <span
          key={i}
          className="jump-icon"
          style={{
            left: it.left + "%",
            top: it.top + "%",
            fontSize: it.size + "px",
            "--h": it.height + "px",
            animationDuration: it.dur + "s",
            animationDelay: it.delay + "s",
          }}
        >
          {it.icon}
        </span>
      ))}
    </div>
  );
}
