// Tiny "confetti" effect: sweets pop out from a point on the screen (used on add-to-cart / wishlist)
export function burst(x, y, emojis = ["🍬", "🍭", "🍩", "🍫", "✨"], count = 10) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "burst-particle";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const dist = 60 + Math.random() * 70;
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.setProperty("--dx", Math.cos(angle) * dist + "px");
    el.style.setProperty("--dy", Math.sin(angle) * dist - 30 + "px");
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
}
