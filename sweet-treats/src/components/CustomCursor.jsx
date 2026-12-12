import { useEffect, useRef } from "react";

// things that should make the cursor change to the "point" icon
const CLICKABLE =
  "a, button, select, label, summary, [role='button'], input[type='checkbox'], input[type='radio'], .product-card, .pm-mini, .thumb-btn";
// typing areas keep the normal text cursor
const TEXT_FIELD = "input:not([type='checkbox']):not([type='radio']):not([type='range']), textarea";

// Sweet cursor icons (only on computers with a mouse, not on phones / tablets):
//   normal            -> 🍭 lollipop
//   over a clickable  -> 🍩 donut (bigger, tilted, deeper shadow)
//   mouse pressed     -> 🍪 cookie
export default function CustomCursor() {
  const icon = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    root.classList.add("has-cursor");

    const onMove = (e) => {
      root.classList.remove("cursor-hidden");
      if (icon.current) icon.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };
    const onOver = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const text = !!t.closest(TEXT_FIELD);
      root.classList.toggle("cursor-text", text);
      root.classList.toggle("cursor-point", !text && !!t.closest(CLICKABLE));
    };
    const onDown = () => root.classList.add("cursor-down");
    const onUp = () => root.classList.remove("cursor-down");
    const onLeave = () => root.classList.add("cursor-hidden");

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    root.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      root.removeEventListener("mouseleave", onLeave);
      root.classList.remove("has-cursor", "cursor-hidden", "cursor-text", "cursor-point", "cursor-down");
    };
  }, []);

  return (
    <div className="cursor-icon" ref={icon} aria-hidden="true">
      <span className="ci-default">🍭</span>
      <span className="ci-point">🍩</span>
      <span className="ci-down">🍪</span>
    </div>
  );
}
