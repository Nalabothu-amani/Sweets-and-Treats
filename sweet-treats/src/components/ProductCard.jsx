import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Stars from "./Stars";
import ProductImage from "./ProductImage";
import useInView from "../hooks/useInView";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { discounted, sizeOf } from "../utils/price";
import { burst } from "../utils/burst";

export default function ProductCard({ p, index = 0 }) {
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWished, notify, openProduct } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [ref, visible] = useInView();
  const cardRef = useRef(null);
  const [size, setSize] = useState(p.sizes[0].label); // default: ½ kg
  const [added, setAdded] = useState(false);
  const [ripples, setRipples] = useState([]);

  const selected = sizeOf(p, size);
  const nowPrice = discounted(selected.price, p.offer);
  const wished = isWished(p.id);
  const isCustomer = user?.role === "user";

  const needLogin = () => {
    notify("Please login as a customer to continue 🔐");
    navigate("/login", { state: { from: location.pathname } });
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!isCustomer) return needLogin();
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 600);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
    addToCart(p.id, size);
    notify(`${p.name} (${size}) added! 🍬`);
    burst(e.clientX, e.clientY, ["🛒", "🍬", "🍩", "✨"]);
  };

  const handleWish = (e) => {
    e.stopPropagation();
    if (!isCustomer) return needLogin();
    const adding = toggleWishlist(p.id);
    notify(adding ? `${p.name} added to wishlist ❤️` : `${p.name} removed from wishlist`);
    if (adding) burst(e.clientX, e.clientY, ["❤️", "💖", "✨"], 8);
  };

  // Buy Now: put this pack in the cart and go straight to checkout
  const handleBuy = (e) => {
    e.stopPropagation();
    if (!isCustomer) return needLogin();
    addToCart(p.id, size);
    notify(`Buying ${p.name} (${size}) ⚡`);
    navigate("/checkout");
  };

  // 3D tilt that follows the mouse
  const onMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", px * 10 + "deg");
    el.style.setProperty("--rx", -py * 10 + "deg");
  };
  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="col-sm-6 col-lg-4">
      <div
        ref={ref}
        className={"reveal " + (visible ? "visible" : "")}
        style={{ transitionDelay: (index % 3) * 150 + "ms" }}
      >
        <div
          ref={cardRef}
          className="product-card"
          tabIndex={0}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          onClick={(e) => {
            if (e.target.closest("button")) return; // buttons do their own job
            openProduct(p.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target === e.currentTarget) openProduct(p.id);
          }}
        >
          <div className="img-wrap">
            <span className="tag">{p.tag}</span>
            {p.offer > 0 && (
              <div className="offer-badge">
                <div>
                  <b>{p.offer}%</b>OFF
                </div>
              </div>
            )}
            <ProductImage product={p} />
            <span className="quick-view">👁️ Quick view</span>
            <button
              className={"wish-btn " + (wished ? "active" : "")}
              onClick={handleWish}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            >
              {wished ? "❤️" : "🤍"}
            </button>
          </div>

          <div className="card-body-sweet">
            <div className="category">{p.category}</div>
            <h5>{p.name}</h5>
            <p className="desc mb-2">{p.desc}</p>
            <div>
              <Stars rating={p.rating} />
              <span className="rating-text">
                {p.reviews ? `${p.rating} (${p.reviews})` : "New • no reviews yet"}
              </span>
            </div>

            <div className="size-toggle">
              {p.sizes.map((s) => (
                <button
                  key={s.label}
                  className={size === s.label ? "active" : ""}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSize(s.label);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <small className="size-note">{selected.note}</small>

            <div className="price-row">
              <span className="price">₹{nowPrice}</span>
              {p.offer > 0 && (
                <>
                  <span className="old-price">₹{selected.price}</span>
                  <span className="save">Save ₹{selected.price - nowPrice}</span>
                </>
              )}
            </div>

            <div className="btn-row">
              <button className={"add-btn " + (added ? "added" : "")} onClick={handleAdd}>
                {added ? "Added ✓" : "Add to Cart 🛒"}
                {ripples.map((r) => (
                  <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />
                ))}
              </button>
              <button className="buy-btn" onClick={handleBuy}>
                ⚡ Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
