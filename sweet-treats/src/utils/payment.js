import { cardBrand, isExpiryValid, isUpi, luhn } from "./validate";

export const METHODS = [
  { id: "upi", label: "UPI", icon: "📱", hint: "GPay, PhonePe, Paytm" },
  { id: "card", label: "Credit / Debit Card", icon: "💳", hint: "Visa, Mastercard, RuPay" },
  { id: "netbanking", label: "Net Banking", icon: "🏦", hint: "All major banks" },
  { id: "wallet", label: "Wallets", icon: "👛", hint: "Paytm, PhonePe, Amazon Pay" },
  { id: "cod", label: "Cash on Delivery", icon: "💵", hint: "Pay when it arrives" },
];

export const UPI_APPS = [
  { id: "gpay", label: "Google Pay", placeholder: "yourname@okaxis" },
  { id: "phonepe", label: "PhonePe", placeholder: "9876543210@ybl" },
  { id: "paytm", label: "Paytm", placeholder: "9876543210@paytm" },
  { id: "bhim", label: "BHIM", placeholder: "yourname@upi" },
  { id: "other", label: "Other UPI", placeholder: "yourname@bank" },
];

export const BANKS = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "Yes Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
];

export const WALLETS = ["Paytm Wallet", "PhonePe Wallet", "Amazon Pay", "MobiKwik", "Freecharge", "Airtel Money"];

export const INITIAL_PAYMENT = {
  method: "upi",
  upiApp: "gpay",
  upiId: "",
  cardNumber: "",
  cardName: "",
  expiry: "",
  cvv: "",
  bank: "",
  wallet: "",
};

// returns "" when everything is fine, otherwise a message to show the customer
export function validatePayment(p) {
  if (p.method === "upi") {
    return isUpi(p.upiId) ? "" : "Enter a valid UPI ID, for example name@okaxis";
  }
  if (p.method === "card") {
    if (!luhn(p.cardNumber)) return "Enter a valid card number";
    if (p.cardName.trim().length < 2) return "Enter the name on the card";
    if (!isExpiryValid(p.expiry)) return "Enter a valid expiry date (MM/YY)";
    const need = cardBrand(p.cardNumber) === "Amex" ? 4 : 3;
    if (p.cvv.length !== need) return `Enter the ${need}-digit CVV`;
    return "";
  }
  if (p.method === "netbanking") return p.bank ? "" : "Choose your bank";
  if (p.method === "wallet") return p.wallet ? "" : "Choose a wallet";
  return "";
}

// what gets saved with the order: NEVER the full card number or the CVV
export function describePayment(p) {
  if (p.method === "upi") return { method: "UPI", detail: p.upiId.trim(), status: "Paid" };
  if (p.method === "card") {
    const last4 = p.cardNumber.replace(/\D/g, "").slice(-4);
    return { method: "Card", detail: `${cardBrand(p.cardNumber)} •••• ${last4}`, status: "Paid" };
  }
  if (p.method === "netbanking") return { method: "Net Banking", detail: p.bank, status: "Paid" };
  if (p.method === "wallet") return { method: "Wallet", detail: p.wallet, status: "Paid" };
  return { method: "Cash on Delivery", detail: "Pay when delivered", status: "Pay on delivery" };
}

export function processingText(p) {
  if (p.method === "upi") return "Waiting for approval in your UPI app...";
  if (p.method === "card") return "Securely verifying your card...";
  if (p.method === "netbanking") return `Connecting to ${p.bank || "your bank"}...`;
  if (p.method === "wallet") return `Connecting to ${p.wallet || "your wallet"}...`;
  return "Placing your order...";
}
