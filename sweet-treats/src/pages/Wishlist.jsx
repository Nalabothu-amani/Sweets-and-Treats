import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useStore } from "../context/StoreContext";

export default function Wishlist() {
  const { products, wishlist } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="page-wrap container">
      <h2 className="section-title">My Wishlist ❤️</h2>
      <p className="section-sub">Your favourite treats, saved for later.</p>

      {items.length === 0 ? (
        <div className="text-center">
          <div className="empty-state">💝</div>
          <p>Nothing here yet. Tap the heart on any sweet to save it.</p>
          <Link to="/" className="btn btn-sweet">
            Find favourites 🍩
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
