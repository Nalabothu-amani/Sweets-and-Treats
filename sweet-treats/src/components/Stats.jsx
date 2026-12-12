import { useEffect, useState } from "react";
import useInView from "../hooks/useInView";

// number that counts up when it scrolls into view
function CountUp({ to, decimals = 0, run }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!run) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / 1500);
      setVal(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);

  return <>{decimals ? val.toFixed(decimals) : Math.round(val)}</>;
}

// Numbers are calculated from the real product list
export default function Stats({ products }) {
  const [ref, visible] = useInView();
  const categories = new Set(products.map((p) => p.category)).size;
  const offers = products.filter((p) => p.offer > 0).length;
  const rated = products.filter((p) => p.reviews > 0); // new items without reviews do not lower the average
  const avg = rated.length ? rated.reduce((s, p) => s + p.rating, 0) / rated.length : 0;

  const items = [
    { icon: "🍰", to: products.length, label: "Sweet treats" },
    { icon: "🗂️", to: categories, label: "Categories" },
    { icon: "🔥", to: offers, label: "Offers running" },
    { icon: "⭐", to: avg, decimals: 1, label: "Average rating" },
  ];

  return (
    <section className="container stats-wrap" ref={ref}>
      <div className="row g-3">
        {items.map((s) => (
          <div className="col-6 col-lg-3" key={s.label}>
            <div className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">
                <CountUp to={s.to} decimals={s.decimals} run={visible} />
              </div>
              <div className="small opacity-75">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
