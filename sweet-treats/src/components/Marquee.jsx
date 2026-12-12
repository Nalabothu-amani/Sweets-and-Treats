import { useStore } from "../context/StoreContext";

// Scrolling ticker with all running offers
export default function Marquee() {
  const { products } = useStore();
  const offers = products.filter((p) => p.offer > 0);
  if (!offers.length) return null;
  const text = offers.map((p) => `🔥 ${p.name} — ${p.offer}% OFF`).join("   •   ");
  return (
    <div className="marquee">
      <span>
        {text}   •   {text}   •
      </span>
    </div>
  );
}
