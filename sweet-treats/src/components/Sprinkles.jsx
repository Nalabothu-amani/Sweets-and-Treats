import { useRef } from "react";

const COLORS = ["#ff5c8a", "#ffc94d", "#6fe3c1", "#7aa2ff", "#ff9a5c"];

// Falling candy sprinkles (pure CSS animation)
export default function Sprinkles({ count = 28 }) {
  const items = useRef(
    Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      dur: 5 + Math.random() * 6,
      delay: Math.random() * 6,
      color: COLORS[i % COLORS.length],
      rot: Math.random() * 360,
    }))
  ).current;

  return items.map((s, i) => (
    <span
      key={i}
      className="sprinkle"
      style={{
        left: s.left + "%",
        background: s.color,
        animationDuration: s.dur + "s",
        animationDelay: s.delay + "s",
        rotate: s.rot + "deg",
      }}
    />
  ));
}
