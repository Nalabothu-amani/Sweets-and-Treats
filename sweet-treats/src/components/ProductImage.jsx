import { useEffect, useState } from "react";

// Shows the product photo; if it can't load, shows the big emoji instead
export default function ProductImage({ product }) {
  const [ok, setOk] = useState(true);

  useEffect(() => {
    setOk(true);
  }, [product.img]);

  if (!ok || !product.img) return <span className="fallback">{product.emoji}</span>;
  return <img src={product.img} alt={product.name} loading="lazy" onError={() => setOk(false)} />;
}
