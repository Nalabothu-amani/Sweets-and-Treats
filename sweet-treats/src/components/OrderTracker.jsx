import { STATUSES } from "../data/orderStatus";
import { formatDate } from "../utils/format";

// Animated order tracking timeline
export default function OrderTracker({ status, history = [] }) {
  const pct = (status / (STATUSES.length - 1)) * 100;

  return (
    <div className="tracker">
      <div className="tracker-line">
        <div className="tracker-fill" style={{ width: pct + "%" }} />
      </div>
      <div className="tracker-steps">
        {STATUSES.map((s, i) => {
          const done = i <= status;
          const current = i === status && status < STATUSES.length - 1;
          const at = history.find((h) => h.status === i)?.at;
          return (
            <div
              key={s.label}
              className={"t-step " + (done ? "done " : "") + (current ? "current" : "")}
            >
              <div className="t-dot">{s.icon}</div>
              <div className="t-label">{s.label}</div>
              {at && <small className="t-time">{formatDate(at)}</small>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
