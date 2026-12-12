import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import PaymentForm from "../components/PaymentForm";
import { STATES } from "../data/states";
import { FREE_DELIVERY } from "../utils/price";
import { formatAddress } from "../utils/format";
import { isPhone, isPincode } from "../utils/validate";
import { INITIAL_PAYMENT, describePayment, processingText, validatePayment } from "../utils/payment";

const EMPTY_ADDRESS = {
  name: "",
  phone: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  type: "Home",
};

function Field({ label, error, children, className = "" }) {
  return (
    <div className={className}>
      <label className="f-label">{label}</label>
      {children}
      {error && <div className="f-error">{error}</div>}
    </div>
  );
}

function validateAddress(a) {
  const e = {};
  if (a.name.trim().length < 2) e.name = "Enter the receiver's full name";
  if (!isPhone(a.phone)) e.phone = "Enter a valid 10-digit mobile number";
  if (a.line1.trim().length < 3) e.line1 = "Enter house / flat / building";
  if (a.line2.trim().length < 3) e.line2 = "Enter street / area / locality";
  if (a.city.trim().length < 2) e.city = "Enter your city";
  if (!a.state) e.state = "Select your state";
  if (!isPincode(a.pincode)) e.pincode = "Enter a valid 6-digit pincode";
  return e;
}

export default function Checkout() {
  const { user } = useAuth();
  const { cartLines, subtotal, savings, delivery, total, myOrders, placeOrder, notify } = useStore();
  const navigate = useNavigate();

  // start from the address used in the last order, if there is one
  const [addr, setAddr] = useState(() => {
    const last = myOrders.find((o) => o.address && typeof o.address === "object");
    return last ? { ...EMPTY_ADDRESS, ...last.address } : { ...EMPTY_ADDRESS, name: user?.name || "" };
  });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1); // 1 = address, 2 = payment
  const [payment, setPayment] = useState(INITIAL_PAYMENT);
  const [payError, setPayError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // nothing to buy -> back to the cart (but not while the success screen is showing)
  if (cartLines.length === 0 && !success) return <Navigate to="/cart" replace />;

  const setField = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });
  const setDigits = (k, max) => (e) => setAddr({ ...addr, [k]: e.target.value.replace(/\D/g, "").slice(0, max) });
  const pct = Math.min(100, (subtotal / FREE_DELIVERY) * 100);

  const goPayment = (e) => {
    e.preventDefault();
    const found = validateAddress(addr);
    setErrors(found);
    if (Object.keys(found).length) {
      notify("Please fix the highlighted address fields");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pay = () => {
    const err = validatePayment(payment);
    setPayError(err);
    if (err) return;
    setProcessing(true);
    timer.current = setTimeout(
      () => {
        const order = placeOrder({ address: { ...addr }, payment: describePayment(payment) });
        setProcessing(false);
        if (order) setSuccess(order);
      },
      payment.method === "cod" ? 900 : 2200
    );
  };

  const stepClass = (n) => (step > n ? "done" : step === n ? "active" : "");

  return (
    <div className="page-wrap container">
      <h2 className="section-title">Checkout 🔒</h2>
      <p className="section-sub">Add your delivery address and choose how you want to pay.</p>

      {/* progress */}
      <div className="stepper">
        <div className="st done">
          <span>✓</span>Cart
        </div>
        <div className={"st-line " + (step >= 1 ? "on" : "")} />
        <div className={"st " + stepClass(1)}>
          <span>{step > 1 ? "✓" : "2"}</span>Address
        </div>
        <div className={"st-line " + (step >= 2 ? "on" : "")} />
        <div className={"st " + stepClass(2)}>
          <span>3</span>Payment
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          {step === 1 && (
            <form className="checkout-card" onSubmit={goPayment} noValidate>
              <h5>📍 Delivery address</h5>

              <div className="type-row">
                {["Home", "Work", "Other"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={"chip " + (addr.type === t ? "active" : "")}
                    onClick={() => setAddr({ ...addr, type: t })}
                  >
                    {t === "Home" ? "🏠" : t === "Work" ? "🏢" : "📍"} {t}
                  </button>
                ))}
              </div>

              <div className="row g-3">
                <Field label="Receiver's full name *" error={errors.name} className="col-md-7">
                  <input className={"form-control " + (errors.name ? "is-invalid" : "")} value={addr.name} onChange={setField("name")} autoComplete="name" />
                </Field>
                <Field label="Mobile number *" error={errors.phone} className="col-md-5">
                  <input
                    className={"form-control " + (errors.phone ? "is-invalid" : "")}
                    inputMode="numeric"
                    placeholder="10-digit number"
                    value={addr.phone}
                    onChange={setDigits("phone", 10)}
                    autoComplete="tel"
                  />
                </Field>
                <Field label="House / Flat / Building *" error={errors.line1} className="col-12">
                  <input className={"form-control " + (errors.line1 ? "is-invalid" : "")} placeholder="e.g. Flat 402, Sunrise Apartments" value={addr.line1} onChange={setField("line1")} />
                </Field>
                <Field label="Street / Area / Locality *" error={errors.line2} className="col-12">
                  <input className={"form-control " + (errors.line2 ? "is-invalid" : "")} placeholder="e.g. Road No. 5, Banjara Hills" value={addr.line2} onChange={setField("line2")} />
                </Field>
                <Field label="Landmark (optional)" className="col-12">
                  <input className="form-control" placeholder="e.g. Near City Mall" value={addr.landmark} onChange={setField("landmark")} />
                </Field>
                <Field label="City / Town *" error={errors.city} className="col-md-4">
                  <input className={"form-control " + (errors.city ? "is-invalid" : "")} value={addr.city} onChange={setField("city")} autoComplete="address-level2" />
                </Field>
                <Field label="State *" error={errors.state} className="col-md-5">
                  <select className={"form-select " + (errors.state ? "is-invalid" : "")} value={addr.state} onChange={setField("state")}>
                    <option value="">Select state</option>
                    {STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Pincode *" error={errors.pincode} className="col-md-3">
                  <input
                    className={"form-control " + (errors.pincode ? "is-invalid" : "")}
                    inputMode="numeric"
                    placeholder="6 digits"
                    value={addr.pincode}
                    onChange={setDigits("pincode", 6)}
                    autoComplete="postal-code"
                  />
                </Field>
              </div>

              <button className="btn btn-sweet mt-4" type="submit">
                Continue to payment →
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="checkout-card">
              <div className="addr-recap">
                <div>
                  <b>
                    {addr.type === "Home" ? "🏠" : addr.type === "Work" ? "🏢" : "📍"} Deliver to {addr.name}
                  </b>
                  <div className="small opacity-75">{formatAddress(addr)}</div>
                  <div className="small opacity-75">📞 {addr.phone}</div>
                </div>
                <button className="auth-link border-0 bg-transparent" onClick={() => setStep(1)}>
                  Change
                </button>
              </div>

              <h5 className="mt-4">💳 Payment method</h5>
              <PaymentForm
                value={payment}
                onChange={(patch) => {
                  setPayError("");
                  setPayment({ ...payment, ...patch });
                }}
              />
              {payError && <div className="alert alert-danger py-2 mt-3 mb-0">{payError}</div>}

              <div className="d-flex flex-wrap gap-2 mt-4">
                <button className="btn btn-ghost" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button className="btn btn-sweet flex-grow-1" onClick={pay} disabled={processing}>
                  {payment.method === "cod" ? `Place Order • ₹${total}` : `Pay ₹${total} securely 🔒`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* order summary */}
        <div className="col-lg-5">
          <div className="summary-card">
            <h5 className="mb-3">Order summary</h5>
            {cartLines.map((l) => (
              <div className="d-flex justify-content-between small py-1" key={l.key}>
                <span>
                  {l.product.emoji} {l.product.name} ({l.size}) × {l.qty}
                </span>
                <span>₹{l.unit * l.qty}</span>
              </div>
            ))}
            <hr />
            <small>
              {subtotal >= FREE_DELIVERY ? "🎉 You got FREE delivery!" : `Add ₹${FREE_DELIVERY - subtotal} more for free delivery`}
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
            <Link to="/cart" className="auth-link small d-inline-block mt-2">
              ← Edit cart
            </Link>
          </div>
        </div>
      </div>

      {/* processing screen */}
      {processing && (
        <div className="overlay-full">
          <div className="overlay-box">
            <div className="spin-donut">🍩</div>
            <h5>{payment.method === "cod" ? "Placing your order" : "Processing payment"}</h5>
            <p className="mb-0 opacity-75">{processingText(payment)}</p>
            <small className="opacity-75">Please do not close this page</small>
          </div>
        </div>
      )}

      {/* success screen */}
      {success && (
        <div className="overlay-full">
          <div className="overlay-box success">
            <svg className="check" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="24" fill="none" />
              <path fill="none" d="M14 27l8 8 16-17" />
            </svg>
            <h4>Order placed!</h4>
            <p className="mb-1">
              Order <b>#{success.id}</b> • ₹{success.total}
            </p>
            <p className="small opacity-75">
              {success.payment.status === "Paid"
                ? `Paid via ${success.payment.method} (${success.payment.detail})`
                : "Pay in cash or UPI when it arrives"}
            </p>
            <div className="d-flex flex-wrap gap-2 justify-content-center">
              <button className="btn btn-sweet" onClick={() => navigate("/orders")}>
                Track my order 📦
              </button>
              <button className="btn btn-ghost" onClick={() => navigate("/")}>
                Keep shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
