import { Link } from "react-router-dom";
import OrderTracker from "../components/OrderTracker";
import { useStore } from "../context/StoreContext";
import { STATUSES } from "../data/orderStatus";
import { formatAddress, formatDate, paymentLabel } from "../utils/format";

export default function Orders() {
  const { myOrders } = useStore();

  if (myOrders.length === 0) {
    return (
      <div className="page-wrap container text-center">
        <div className="empty-state">📦</div>
        <h2 className="section-title">No orders yet</h2>
        <p className="section-sub">Place your first order and track it here.</p>
        <Link to="/" className="btn btn-sweet">
          Order now 🍰
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrap container">
      <h2 className="section-title">My Orders 📦</h2>
      <p className="section-sub">Track every order from the oven to your door.</p>

      {myOrders.map((o) => {
        const paid = o.payment?.status === "Paid";
        return (
          <div className={"order-card " + (o.cancelled ? "is-cancelled" : "")} key={o.id}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div>
                <b>Order #{o.id}</b>
                <div className="small opacity-75">Placed on {formatDate(o.createdAt)}</div>
              </div>
              {o.cancelled ? (
                <span className="status-pill s-cancel">Cancelled</span>
              ) : (
                <span className={"status-pill s" + o.status}>{STATUSES[o.status].label}</span>
              )}
            </div>

            {o.cancelled ? (
              <div className="cancel-banner">
                <b>❌ This order was cancelled by the store</b>
                <div className="small">
                  Reason: {o.cancelReason || "Not specified"}
                  {o.cancelledAt && <span className="opacity-75"> • {formatDate(o.cancelledAt)}</span>}
                </div>
                <div className="small mt-1">
                  {paid
                    ? `💸 Your payment of ₹${o.total} will be refunded to your original payment method in 3–5 working days.`
                    : "No payment was collected for this order."}
                </div>
              </div>
            ) : (
              <>
                <OrderTracker status={o.status} history={o.history} />
                <p className="tracker-msg">
                  {STATUSES[o.status].icon} {STATUSES[o.status].msg}
                </p>
              </>
            )}

            <div className="row g-3 mt-1">
              <div className="col-md-7">
                {o.items.map((it, i) => (
                  <div className="d-flex justify-content-between small py-1" key={i}>
                    <span>
                      {it.emoji} {it.name} ({it.size}) × {it.qty}
                    </span>
                    <span>₹{it.unit * it.qty}</span>
                  </div>
                ))}
                <div className="d-flex justify-content-between small py-1 opacity-75">
                  <span>Delivery</span>
                  <span>{o.delivery === 0 ? "FREE" : "₹" + o.delivery}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold border-top pt-2 mt-1">
                  <span>Total</span>
                  <span>₹{o.total}</span>
                </div>
                <div className="pay-line">
                  💳 {paymentLabel(o)}
                  {o.payment?.detail && o.payment.method !== "Cash on Delivery" && <span> • {o.payment.detail}</span>}
                  <span className={"pay-pill " + (paid ? "paid" : "due")}>{o.payment ? o.payment.status : "Pay on delivery"}</span>
                </div>
              </div>
              <div className="col-md-5 small">
                <b>Delivering to {o.address && typeof o.address === "object" && o.address.type ? `(${o.address.type})` : ""}</b>
                <div>{o.customer}</div>
                <div>📞 {o.phone}</div>
                <div className="opacity-75">{formatAddress(o.address)}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
