import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { FREE_DELIVERY } from "../utils/price";

export default function Cart() {
  const { cartLines, subtotal, savings, delivery, total, changeQty, removeItem } = useStore();
  const navigate = useNavigate();
  const pct = Math.min(100, (subtotal / FREE_DELIVERY) * 100);

  if (cartLines.length === 0) {
    return (
      <div className="page-wrap container text-center">
        <div className="empty-state">🛒</div>
        <h2 className="section-title">Your cart is empty</h2>
        <p className="section-sub">Add something sweet from the menu!</p>
        <Link to="/" className="btn btn-sweet">
          Browse sweets 🍩
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrap container">
      <h2 className="section-title">Your Cart 🛍️</h2>
      <p className="section-sub">Review your sweets, then continue to checkout.</p>

      <div className="row g-4">
        <div className="col-lg-7">
          {cartLines.map((l) => (
            <div className="cart-row" key={l.key}>
              <div className="thumb">{l.product.emoji}</div>
              <div className="flex-grow-1">
                <div className="fw-semibold">{l.product.name}</div>
                <small className="opacity-75">
                  Pack: <b>{l.size}</b> • ₹{l.unit} each
                  {l.product.offer > 0 && <span className="ms-1 text-success">({l.product.offer}% off)</span>}
                </small>
              </div>
              <div className="qty d-flex align-items-center gap-2">
                <button onClick={() => changeQty(l.key, -1)}>−</button>
                <b>{l.qty}</b>
                <button onClick={() => changeQty(l.key, 1)}>+</button>
              </div>
              <div className="fw-bold line-total">₹{l.unit * l.qty}</div>
              <button className="remove-btn" onClick={() => removeItem(l.key)} aria-label="Remove">
                ✕
              </button>
            </div>
          ))}
          <Link to="/" className="auth-link">
            ← Continue shopping
          </Link>
        </div>

        <div className="col-lg-5">
          <div className="summary-card">
            <h5 className="mb-3">Order summary</h5>
            <small>
              {subtotal >= FREE_DELIVERY
                ? "🎉 You got FREE delivery!"
                : `Add ₹${FREE_DELIVERY - subtotal} more for free delivery`}
            </small>
            <div className="progress my-2">
              <div className="progress-bar" style={{ width: pct + "%" }} />
            </div>

            <div className="sum-line">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {savings > 0 && (
              <div className="sum-line text-success">
                <span>You saved with offers 🎁</span>
                <span>₹{savings}</span>
              </div>
            )}
            <div className="sum-line">
              <span>Delivery</span>
              <span>{delivery === 0 ? "FREE" : "₹" + delivery}</span>
            </div>
            <div className="sum-line total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <button className="btn btn-sweet w-100 mt-3" onClick={() => navigate("/checkout")}>
              Proceed to Checkout →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
