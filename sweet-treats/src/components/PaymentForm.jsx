import { useState } from "react";
import { BANKS, METHODS, UPI_APPS, WALLETS } from "../utils/payment";
import { cardBrand, formatCardNumber, formatExpiry } from "../utils/validate";

// Payment options: UPI, card (with live card preview), net banking, wallets and cash on delivery.
// value = payment state, onChange(patch) merges changes into it.
export default function PaymentForm({ value, onChange }) {
  const [flip, setFlip] = useState(false); // card flips over while typing the CVV
  const set = (patch) => onChange({ ...patch });

  const brand = cardBrand(value.cardNumber);
  const cvvLength = brand === "Amex" ? 4 : 3;
  const upiApp = UPI_APPS.find((a) => a.id === value.upiApp) || UPI_APPS[0];

  return (
    <div className="pay-layout">
      {/* method list */}
      <div className="pay-methods" role="tablist">
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={value.method === m.id}
            className={"pay-method " + (value.method === m.id ? "active" : "")}
            onClick={() => set({ method: m.id })}
          >
            <span className="pm-icon">{m.icon}</span>
            <span>
              <b>{m.label}</b>
              <small>{m.hint}</small>
            </span>
          </button>
        ))}
      </div>

      {/* panel of the chosen method (key restarts the entrance animation) */}
      <div className="pay-panel" key={value.method}>
        {value.method === "upi" && (
          <>
            <h6>Pay with UPI</h6>
            <div className="chip-row">
              {UPI_APPS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={"chip " + (value.upiApp === a.id ? "active" : "")}
                  onClick={() => set({ upiApp: a.id })}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <label className="f-label">UPI ID</label>
            <input
              className="form-control"
              placeholder={upiApp.placeholder}
              value={value.upiId}
              onChange={(e) => set({ upiId: e.target.value })}
              autoComplete="off"
            />
            <small className="opacity-75 d-block mt-2">
              You will get a payment request in your {upiApp.label} app. Approve it to confirm the order.
            </small>
          </>
        )}

        {value.method === "card" && (
          <>
            <h6>Credit / Debit Card</h6>
            <div className={"cc " + (flip ? "flip" : "")} aria-hidden="true">
              <div className="cc-inner">
                <div className="cc-face cc-front">
                  <div className="cc-top">
                    <span className="cc-chip" />
                    <span className="cc-brand">{brand}</span>
                  </div>
                  <div className="cc-number">{value.cardNumber || "•••• •••• •••• ••••"}</div>
                  <div className="cc-bottom">
                    <span>{value.cardName.toUpperCase() || "YOUR NAME"}</span>
                    <span>{value.expiry || "MM/YY"}</span>
                  </div>
                </div>
                <div className="cc-face cc-back">
                  <div className="cc-strip" />
                  <div className="cc-cvv">{value.cvv ? "•".repeat(value.cvv.length) : "•••"}</div>
                </div>
              </div>
            </div>

            <label className="f-label">Card number</label>
            <input
              className="form-control"
              inputMode="numeric"
              placeholder="1234 5678 9012 3456"
              value={value.cardNumber}
              onChange={(e) => set({ cardNumber: formatCardNumber(e.target.value) })}
              autoComplete="off"
            />
            <label className="f-label">Name on card</label>
            <input
              className="form-control"
              placeholder="As printed on the card"
              value={value.cardName}
              onChange={(e) => set({ cardName: e.target.value.replace(/[^a-zA-Z .]/g, "") })}
              autoComplete="off"
            />
            <div className="row g-2">
              <div className="col-6">
                <label className="f-label">Expiry</label>
                <input
                  className="form-control"
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={value.expiry}
                  onChange={(e) => set({ expiry: formatExpiry(e.target.value) })}
                  autoComplete="off"
                />
              </div>
              <div className="col-6">
                <label className="f-label">CVV</label>
                <input
                  className="form-control"
                  type="password"
                  inputMode="numeric"
                  placeholder={"•".repeat(cvvLength)}
                  value={value.cvv}
                  onFocus={() => setFlip(true)}
                  onBlur={() => setFlip(false)}
                  onChange={(e) => set({ cvv: e.target.value.replace(/\D/g, "").slice(0, cvvLength) })}
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="demo-box mt-3">
              Demo store: no real money is taken. Test card <b>4111 1111 1111 1111</b>, any future expiry, any CVV.
            </div>
          </>
        )}

        {value.method === "netbanking" && (
          <>
            <h6>Choose your bank</h6>
            <div className="bank-grid">
              {BANKS.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={"bank " + (value.bank === b ? "active" : "")}
                  onClick={() => set({ bank: b })}
                >
                  <span className="bank-logo">{b.charAt(0)}</span>
                  {b}
                </button>
              ))}
            </div>
            <small className="opacity-75 d-block mt-2">You will be taken to your bank's secure page to finish the payment.</small>
          </>
        )}

        {value.method === "wallet" && (
          <>
            <h6>Choose a wallet</h6>
            <div className="chip-row">
              {WALLETS.map((w) => (
                <button
                  key={w}
                  type="button"
                  className={"chip big " + (value.wallet === w ? "active" : "")}
                  onClick={() => set({ wallet: w })}
                >
                  👛 {w}
                </button>
              ))}
            </div>
            <small className="opacity-75 d-block mt-2">The amount is deducted from your wallet balance.</small>
          </>
        )}

        {value.method === "cod" && (
          <>
            <h6>Cash on Delivery</h6>
            <div className="cod-box">
              <div className="cod-icon">💵</div>
              <div>
                Pay in <b>cash or UPI</b> to our delivery partner when your sweets arrive.
                <ul>
                  <li>Please keep the exact amount ready</li>
                  <li>No extra COD charges</li>
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
