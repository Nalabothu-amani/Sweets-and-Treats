import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { CATEGORY_INFO } from "../data/products";
import { discounted, sizeOf } from "../utils/price";
import { burst } from "../utils/burst";
import ProductImage from "./ProductImage";
import Stars from "./Stars";

// Pop-up with full details of a product. Opens when a product card is clicked.
export default function ProductModal() {
  const { products, selectedId, openProduct, closeProduct, addToCart, toggleWishlist, isWished, notify } =
    useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const cardRef = useRef(null);

  const product = products.find((p) => p.id === selectedId);
  const [size, setSize] = useState("½ kg");
  const [qty, setQty] = useState(1);

  // each time a new product opens: reset pack size, quantity and scroll position
  useEffect(() => {
    if (!product) return;
    setSize(product.sizes[0].label);
    setQty(1);
    cardRef.current?.scrollTo(0, 0);
  }, [selectedId]);

  // close with the Escape key and stop the page behind from scrolling
  useEffect(() => {
    if (!product) return;
    const onKey = (e) => e.key === "Escape" && closeProduct();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [selectedId]);

  // close when the page (route) changes
  useEffect(() => {
    closeProduct();
  }, [location.pathname]);

  if (!product) return null;

  const selected = sizeOf(product, size);
  const unit = discounted(selected.price, product.offer);
  const isCustomer = user?.role === "user";
  const wished = isWished(product.id);

  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category);
  const related = [...sameCategory, ...others].slice(0, 3);

  const needLogin = () => {
    closeProduct();
    notify("Please login as a customer to continue 🔐");
    navigate("/login", { state: { from: location.pathname } });
  };

  const handleAdd = (e) => {
    if (!isCustomer) return needLogin();
    addToCart(product.id, selected.label, qty);
    notify(`${qty} × ${product.name} (${selected.label}) added! 🍬`);
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, ["🛒", "🍬", "🍩", "✨"]);
  };

  // Buy Now: add the chosen pack and quantity, then go straight to checkout
  const handleBuy = () => {
    if (!isCustomer) return needLogin();
    addToCart(product.id, selected.label, qty);
    notify(`Buying ${qty} × ${product.name} (${selected.label}) ⚡`);
    closeProduct();
    navigate("/checkout");
  };

  const handleWish = (e) => {
    if (!isCustomer) return needLogin();
    const adding = toggleWishlist(product.id);
    notify(adding ? `${product.name} added to wishlist ❤️` : `${product.name} removed from wishlist`);
    if (adding) {
      const r = e.currentTarget.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top, ["❤️", "💖", "✨"], 8);
    }
  };

  return (
    <div className="pm-backdrop" onClick={closeProduct}>
      <div
        className="pm-card"
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
      >
        <button className="pm-close" onClick={closeProduct} aria-label="Close">
          ✕
        </button>

        <div className="pm-grid">
          <div className="pm-media">
            <ProductImage product={product} />
            {product.offer > 0 && (
              <div className="offer-badge pm-offer">
                <div>
                  <b>{product.offer}%</b>OFF
                </div>
              </div>
            )}
            <span className="tag">{product.tag}</span>
          </div>

          <div className="pm-info">
            <div className="category">{product.category}</div>
            <h3 className="pm-title">{product.name}</h3>
            <div className="mb-2">
              <Stars rating={product.rating} />
              <span className="rating-text">
                {product.reviews ? `${product.rating} • ${product.reviews} reviews` : "New • no reviews yet"}
              </span>
            </div>
            <p className="pm-desc">{product.desc}</p>

            <ul className="pm-list">
              {(CATEGORY_INFO[product.category] || []).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>

            <div className="pm-label">Choose pack size</div>
            <div className="pm-sizes">
              {product.sizes.map((s) => (
                <button
                  key={s.label}
                  className={"pm-size " + (size === s.label ? "active" : "")}
                  onClick={() => setSize(s.label)}
                >
                  <b>{s.label}</b>
                  <small>{s.note}</small>
                  <span>₹{discounted(s.price, product.offer)}</span>
                </button>
              ))}
            </div>

            <div className="d-flex align-items-center gap-3 flex-wrap my-3">
              <div className="qty d-flex align-items-center gap-2">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <b>{qty}</b>
                <button onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
              </div>
              <div>
                <span className="price">₹{unit * qty}</span>
                {product.offer > 0 && (
                  <>
                    <span className="old-price ms-2">₹{selected.price * qty}</span>
                    <span className="save ms-2">Save ₹{(selected.price - unit) * qty}</span>
                  </>
                )}
              </div>
            </div>

            <div className="pm-actions">
              <button className="btn btn-sweet flex-grow-1" onClick={handleAdd}>
                Add to Cart 🛒
              </button>
              <button className="btn btn-buy flex-grow-1" onClick={handleBuy}>
                ⚡ Buy Now
              </button>
              <button
                className={"pm-wish " + (wished ? "active" : "")}
                onClick={handleWish}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              >
                {wished ? "❤️" : "🤍"}
              </button>
            </div>
            <small className="d-block mt-3 opacity-75">🛵 Delivery in 60–90 minutes • Free delivery above ₹499</small>
            {product.file && (
              <small className="d-block mt-2 photo-credit">
                📷 Photo:{" "}
                <a
                  href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(product.file)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikimedia Commons
                </a>
              </small>
            )}
          </div>
        </div>

        <div className="pm-related">
          <h6>You may also like</h6>
          <div className="pm-related-row">
            {related.map((r) => (
              <button key={r.id} className="pm-mini" onClick={() => openProduct(r.id)}>
                <span className="pm-mini-img">
                  <ProductImage product={r} />
                </span>
                <span>
                  <span className="pm-mini-name">{r.name}</span>
                  <small className="d-block opacity-75">from ₹{discounted(r.sizes[0].price, r.offer)}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
