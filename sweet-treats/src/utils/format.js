export const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

// Works for new orders (address is an object) and old orders (address was one text line)
export const formatAddress = (a) => {
  if (!a) return "";
  if (typeof a === "string") return a;
  return [a.line1, a.line2, a.landmark && `Near ${a.landmark}`, `${a.city}, ${a.state} - ${a.pincode}`]
    .filter(Boolean)
    .join(", ");
};

export const paymentLabel = (o) => (o.payment ? o.payment.method : "Cash on Delivery");
