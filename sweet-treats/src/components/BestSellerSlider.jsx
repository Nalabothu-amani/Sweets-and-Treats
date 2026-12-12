import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { discounted } from "../utils/price";
import { burst } from "../utils/burst";
import ProductImage from "./ProductImage";
import Sprinkles from "./Sprinkles";
import Stars from "./Stars";

const SLIDE_MS = 5000; // each slide stays for 5 seconds
const TICK_MS = 100;
const SLIDES = 6; // how many "most ordered" items are shown

// number that rolls up from 0 every time a new slide appears
function RollingNumber({ value }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / 1100);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown.toLocaleString("en-IN")}</>;
}

// Top-of-page slider with the most ordered items. Changes every 5 seconds.
export default function BestSellerSlider({ onExplore }) {
  const { products, orders, addToCart, openProduct, notify } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // most ordered = starting number of orders + real orders placed in this app
  const slides = useMemo(() => {
    const real = {};
    orders.forEach((o) =>
      o.items.forEach((it) => {
        real[it.name] = (real[it.name] || 0) + it.qty;
      })
    );
    return products
      .map((p) => ({ ...p, total: (p.orders || 0) + (real[p.name] || 0) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, SLIDES);
  }, [products, orders]);

  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const count = slides.length;
  const go = (i) => {
    setIndex(((i % count) + count) % count);
    setElapsed(0);
  };

  // auto-advance: a progress timer that fills in 5 seconds, then moves to the next slide
  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => {
      setElapsed((e) => {
        if (e + TICK_MS >= SLIDE_MS) {
          setIndex((i) => (i + 1) % count);
          return 0;
        }
        return e + TICK_MS;
      });
    }, TICK_MS);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) return null;
  const p = slides[Math.min(index, count - 1)];
  const size = p.sizes[0];
  const now = discounted(size.price, p.offer);
  const isCustomer = user?.role === "user";

  const needLogin = () => {
    notify("Please login as a customer to continue 🔐");
    navigate("/login", { state: { from: location.pathname } });
  };

  const buyNow = () => {
    if (!isCustomer) return needLogin();
    addToCart(p.id, size.label);
    notify(`Buying ${p.name} (${size.label}) ⚡`);
    navigate("/checkout");
  };

  const addCart = (e) => {
    if (!isCustomer) return needLogin();
    addToCart(p.id, size.label);
    notify(`${p.name} (${size.label}) added! 🍬`);
    burst(e.clientX, e.clientY, ["🛒", "🍬", "🍩", "✨"]);
  };

  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    touchX.current = null;
  };

  return (
    <section
      className="slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Most ordered sweets"
    >
      <Sprinkles count={16} />

      {/* progress bar: fills in 5 seconds */}
      <div className="slider-progress">
        <div style={{ width: (elapsed / SLIDE_MS) * 100 + "%" }} />
      </div>

      <div className="container position-relative">
        {/* key={p.id} restarts every animation when the slide changes */}
        <div className="row align-items-center slide" key={p.id}>
          <div className="col-lg-6 slide-text order-2 order-lg-1">
            <div className="rank-row">
              <span className="rank-badge">🏆 #{index + 1} Most Ordered</span>
              <span className="rank-count">
                <RollingNumber value={p.total} /> orders
              </span>
            </div>

            <h1 className="slide-title">{p.name}</h1>
            <p className="slide-desc">{p.desc}</p>

            <div className="mb-3">
              <Stars rating={p.rating} />
              <span className="rating-text">
                {p.reviews ? `${p.rating} • ${p.reviews} reviews` : "New arrival"}
              </span>
            </div>

            <div className="slide-price">
              <span className="price">₹{now}</span>
              {p.offer > 0 && (
                <>
                  <span className="old-price">₹{size.price}</span>
                  <span className="save">{p.offer}% OFF</span>
                </>
              )}
              <small className="opacity-75 ms-1">starting at {size.label}</small>
            </div>

            <div className="slide-actions">
              <button className="btn btn-buy" onClick={buyNow}>
                ⚡ Buy Now
              </button>
              <button className="btn btn-sweet" onClick={addCart}>
                Add to Cart 🛒
              </button>
              <button className="btn btn-ghost" onClick={() => openProduct(p.id)}>
                View details
              </button>
            </div>

            <button className="slider-link" onClick={onExplore}>
              Explore full menu ↓
            </button>
          </div>

          <div className="col-lg-6 slide-media order-1 order-lg-2">
            <div className="blob-wrap">
              <div className="blob">
                <ProductImage product={p} />
              </div>
              <span className="float-emoji e1">{p.emoji}</span>
              <span className="float-emoji e2">✨</span>
              <span className="float-emoji e3">🍬</span>
              {p.offer > 0 && (
                <div className="offer-badge slide-offer">
                  <div>
                    <b>{p.offer}%</b>OFF
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* arrows */}
        <button className="slider-arrow left" onClick={() => go(index - 1)} aria-label="Previous">
          ‹
        </button>
        <button className="slider-arrow right" onClick={() => go(index + 1)} aria-label="Next">
          ›
        </button>
      </div>

      {/* thumbnails */}
      <div className="slider-thumbs">
        {slides.map((s, i) => (
          <button
            key={s.id}
            className={"thumb-btn " + (i === index ? "active" : "")}
            onClick={() => go(i)}
            aria-label={`Show ${s.name}`}
          >
            <span className="thumb-img">
              <ProductImage product={s} />
            </span>
            <span className="thumb-name">{s.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
