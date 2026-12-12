import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import AddItemForm from "../components/AddItemForm";
import ProductImage from "../components/ProductImage";
import { STATUSES } from "../data/orderStatus";
import { formatAddress, formatDate, paymentLabel } from "../utils/format";

const CANCEL_REASONS = [
  "Item out of stock",
  "Unable to deliver to this address",
  "Payment issue",
  "Customer asked to cancel",
  "Other",
];

const ORDER_FILTERS = [
  ["all", "All"],
  ["active", "In progress"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
];

export default function AdminDashboard() {
  const {
    orders,
    products,
    updateOrderStatus,
    cancelOrder,
    updateProduct,
    removeProduct,
    resetProducts,
    notify,
  } = useStore();
  const { getUsers } = useAuth();

  const [tab, setTab] = useState("orders");
  const [orderFilter, setOrderFilter] = useState("all");
  const [cancelFor, setCancelFor] = useState(null); // order id waiting for cancel confirmation
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [removeFor, setRemoveFor] = useState(null); // product id waiting for remove confirmation

  const users = getUsers();
  const lastStage = STATUSES.length - 1;
  const live = orders.filter((o) => !o.cancelled);
  const inProgress = live.filter((o) => o.status < lastStage).length;
  const revenue = live.reduce((s, o) => s + o.total, 0);
  const cancelledCount = orders.length - live.length;

  const stats = [
    { icon: "📦", label: "Total Orders", value: orders.length },
    { icon: "⏳", label: "In Progress", value: inProgress },
    { icon: "💰", label: "Revenue (not cancelled)", value: "₹" + revenue },
    { icon: "❌", label: "Cancelled", value: cancelledCount },
    { icon: "👥", label: "Customers", value: users.length },
  ];

  const shownOrders = orders.filter((o) => {
    if (orderFilter === "active") return !o.cancelled && o.status < lastStage;
    if (orderFilter === "delivered") return !o.cancelled && o.status === lastStage;
    if (orderFilter === "cancelled") return o.cancelled;
    return true;
  });

  const changeStatus = (id, status) => {
    updateOrderStatus(id, status);
    notify(`Order ${id}: ${STATUSES[status].label}`);
  };

  const confirmCancel = (o) => {
    cancelOrder(o.id, reason);
    notify(`Order ${o.id} cancelled`);
    setCancelFor(null);
    setReason(CANCEL_REASONS[0]);
  };

  const confirmRemove = (p) => {
    removeProduct(p.id);
    notify(`${p.name} removed from the menu`);
    setRemoveFor(null);
  };

  const setOffer = (p, value) =>
    updateProduct(p.id, { offer: Math.min(90, Math.max(0, Number(value) || 0)) });

  const setSizePrice = (p, label, value) =>
    updateProduct(p.id, {
      sizes: p.sizes.map((s) => (s.label === label ? { ...s, price: Math.max(0, Number(value) || 0) } : s)),
    });

  return (
    <div className="page-wrap container">
      <h2 className="section-title">Admin Dashboard 🛠️</h2>
      <p className="section-sub">Manage orders, the menu, offers and customers.</p>

      <div className="row g-3 mb-4 justify-content-center">
        {stats.map((s) => (
          <div className="col-6 col-md-4 col-lg" key={s.label}>
            <div className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="small opacity-75">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mb-3">
        {[
          ["orders", "📦 Orders"],
          ["products", "🍰 Menu & Offers"],
          ["customers", "👥 Customers"],
        ].map(([key, label]) => (
          <button key={key} className={"filter-btn " + (tab === key ? "active" : "")} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {/* ---------- Orders ---------- */}
      {tab === "orders" && (
        <>
          <div className="text-center mb-2">
            {ORDER_FILTERS.map(([key, label]) => (
              <button
                key={key}
                className={"chip " + (orderFilter === key ? "active" : "")}
                onClick={() => setOrderFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="admin-panel table-responsive">
            {shownOrders.length === 0 ? (
              <p className="text-center m-4">
                {orders.length === 0
                  ? "No orders yet. Place one from a customer account to test tracking."
                  : "No orders in this filter."}
              </p>
            ) : (
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer &amp; address</th>
                    <th>Items</th>
                    <th>Payment</th>
                    <th>Tracking / Action</th>
                  </tr>
                </thead>
                <tbody>
                  {shownOrders.map((o) => {
                    const delivered = !o.cancelled && o.status === lastStage;
                    const paid = o.payment?.status === "Paid";
                    return (
                      <tr key={o.id} className={o.cancelled ? "row-cancelled" : ""}>
                        <td>
                          <b>#{o.id}</b>
                          <div className="small opacity-75">{formatDate(o.createdAt)}</div>
                          <div className="fw-bold mt-1">₹{o.total}</div>
                        </td>
                        <td style={{ minWidth: 220 }}>
                          <b>{o.customer}</b>
                          {o.address?.type && <span className="addr-type">{o.address.type}</span>}
                          <div className="small opacity-75">📞 {o.phone}</div>
                          <div className="small opacity-75">{formatAddress(o.address)}</div>
                        </td>
                        <td className="small">
                          {o.items.map((it, i) => (
                            <div key={i}>
                              {it.emoji} {it.name} ({it.size}) × {it.qty}
                            </div>
                          ))}
                        </td>
                        <td className="small">
                          {paymentLabel(o)}
                          {o.payment?.detail && o.payment.method !== "Cash on Delivery" && (
                            <div className="opacity-75">{o.payment.detail}</div>
                          )}
                          <span className={"pay-pill " + (paid ? "paid" : "due")}>
                            {o.payment ? o.payment.status : "Pay on delivery"}
                          </span>
                        </td>
                        <td style={{ minWidth: 210 }}>
                          {o.cancelled ? (
                            <>
                              <span className="status-pill s-cancel">Cancelled</span>
                              <div className="small mt-1">Reason: {o.cancelReason}</div>
                              {paid && <div className="small text-warning-emphasis">Refund ₹{o.total} to customer</div>}
                            </>
                          ) : (
                            <>
                              <span className={"status-pill s" + o.status}>{STATUSES[o.status].label}</span>
                              <select
                                className="form-select form-select-sm mt-2"
                                value={o.status}
                                onChange={(e) => changeStatus(o.id, Number(e.target.value))}
                              >
                                {STATUSES.map((s, i) => (
                                  <option key={s.label} value={i}>
                                    {s.icon} {s.label}
                                  </option>
                                ))}
                              </select>
                              {!delivered && (
                                <button
                                  className="btn btn-sm btn-sweet mt-2 w-100"
                                  onClick={() => changeStatus(o.id, o.status + 1)}
                                >
                                  Next: {STATUSES[o.status + 1].label} ➜
                                </button>
                              )}

                              {/* cancel order (not possible after delivery) */}
                              {!delivered &&
                                (cancelFor === o.id ? (
                                  <div className="cancel-box">
                                    <label className="f-label">Reason for cancelling</label>
                                    <select
                                      className="form-select form-select-sm"
                                      value={reason}
                                      onChange={(e) => setReason(e.target.value)}
                                    >
                                      {CANCEL_REASONS.map((r) => (
                                        <option key={r}>{r}</option>
                                      ))}
                                    </select>
                                    <div className="d-flex gap-2 mt-2">
                                      <button className="btn btn-sm btn-danger flex-grow-1" onClick={() => confirmCancel(o)}>
                                        Yes, cancel
                                      </button>
                                      <button className="btn btn-sm btn-outline-secondary" onClick={() => setCancelFor(null)}>
                                        Keep
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    className="btn btn-sm btn-outline-danger mt-2 w-100"
                                    onClick={() => {
                                      setCancelFor(o.id);
                                      setReason(CANCEL_REASONS[0]);
                                    }}
                                  >
                                    ✕ Cancel order
                                  </button>
                                ))}
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ---------- Menu & offers ---------- */}
      {tab === "products" && (
        <>
          <AddItemForm />

          <div className="admin-panel table-responsive mt-4">
            <div className="d-flex justify-content-between align-items-center p-2">
              <b>Current menu ({products.length} items)</b>
            </div>
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>½ kg (₹)</th>
                  <th>1 kg (₹)</th>
                  <th>2 kg (₹)</th>
                  <th>Offer %</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ minWidth: 200 }}>
                      <div className="d-flex align-items-center gap-2">
                        <span className="mini-thumb">
                          <ProductImage product={p} />
                        </span>
                        <span>
                          <b>{p.name}</b>
                          <div className="small opacity-75">{p.category}</div>
                        </span>
                      </div>
                    </td>
                    {p.sizes.map((s) => (
                      <td key={s.label}>
                        <input
                          type="number"
                          min="0"
                          className="form-control form-control-sm"
                          style={{ width: 90 }}
                          value={s.price}
                          onChange={(e) => setSizePrice(p, s.label, e.target.value)}
                        />
                      </td>
                    ))}
                    <td>
                      <input
                        type="number"
                        min="0"
                        max="90"
                        className="form-control form-control-sm"
                        style={{ width: 80 }}
                        value={p.offer}
                        onChange={(e) => setOffer(p, e.target.value)}
                      />
                    </td>
                    <td style={{ minWidth: 150 }}>
                      {removeFor === p.id ? (
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-danger" onClick={() => confirmRemove(p)}>
                            Yes, remove
                          </button>
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => setRemoveFor(null)}>
                            No
                          </button>
                        </div>
                      ) : (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => setRemoveFor(p.id)}>
                          🗑 Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-end p-2">
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  resetProducts();
                  notify("Menu reset to default");
                }}
              >
                Reset menu to default
              </button>
            </div>
          </div>
        </>
      )}

      {/* ---------- Customers ---------- */}
      {tab === "customers" && (
        <div className="admin-panel table-responsive">
          {users.length === 0 ? (
            <p className="text-center m-4">No customers registered yet.</p>
          ) : (
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Orders</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.email}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{formatDate(u.joined)}</td>
                    <td>{orders.filter((o) => o.email === u.email).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
