import { createContext, useContext, useEffect, useRef, useState } from "react";
import { PRODUCTS } from "../data/products";
import { load, save } from "../utils/storage";
import { DELIVERY_FEE, FREE_DELIVERY, finalPrice, sizePrice } from "../utils/price";
import { STATUSES } from "../data/orderStatus";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const email = user?.email;

  // v3 key: the menu now has 18 items and a 2 kg size, so old saved menus are ignored
  const [products, setProducts] = useState(() => load("st_products_v4", PRODUCTS));
  const [carts, setCarts] = useState(() => load("st_carts", {})); // { email: [lines] }
  const [wishlists, setWishlists] = useState(() => load("st_wishlists", {})); // { email: [ids] }
  const [orders, setOrders] = useState(() => load("st_orders", []));
  const [toast, setToast] = useState("");
  const [selectedId, setSelectedId] = useState(null); // product shown in the detail popup
  const toastTimer = useRef(null);

  // keep other open tabs (e.g. admin in one tab, customer in another) in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "st_products_v4") setProducts(load("st_products_v4", PRODUCTS));
      if (e.key === "st_carts") setCarts(load("st_carts", {}));
      if (e.key === "st_wishlists") setWishlists(load("st_wishlists", {}));
      if (e.key === "st_orders") setOrders(load("st_orders", []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // helper: update state + save to localStorage
  const persist = (setter, key) => (fn) =>
    setter((prev) => {
      const next = fn(prev);
      save(key, next);
      return next;
    });
  const updProducts = persist(setProducts, "st_products_v4");
  const updCarts = persist(setCarts, "st_carts");
  const updWishlists = persist(setWishlists, "st_wishlists");
  const updOrders = persist(setOrders, "st_orders");

  const notify = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };

  /* ---------- Cart ---------- */
  const cart = (email && carts[email]) || [];

  const cartLines = cart
    .map((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (!product) return null;
      return {
        ...line,
        product,
        unit: finalPrice(product, line.size),
        original: sizePrice(product, line.size),
      };
    })
    .filter(Boolean);

  const cartCount = cartLines.reduce((n, l) => n + l.qty, 0);
  const subtotal = cartLines.reduce((s, l) => s + l.unit * l.qty, 0);
  const savings = cartLines.reduce((s, l) => s + (l.original - l.unit) * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  const addToCart = (productId, size, qty = 1) => {
    if (!email) return;
    updCarts((prev) => {
      const list = [...(prev[email] || [])];
      const key = `${productId}|${size}`;
      const i = list.findIndex((l) => l.key === key);
      if (i >= 0) list[i] = { ...list[i], qty: list[i].qty + qty };
      else list.push({ key, productId, size, qty });
      return { ...prev, [email]: list };
    });
  };

  const changeQty = (key, delta) =>
    updCarts((prev) => ({
      ...prev,
      [email]: (prev[email] || [])
        .map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    }));

  const removeItem = (key) =>
    updCarts((prev) => ({ ...prev, [email]: (prev[email] || []).filter((l) => l.key !== key) }));

  /* ---------- Wishlist ---------- */
  // only count items that are still on the menu (admin may have removed some)
  const wishlist = ((email && wishlists[email]) || []).filter((id) => products.some((p) => p.id === id));
  const isWished = (id) => wishlist.includes(id);

  const toggleWishlist = (id) => {
    if (!email) return false;
    const adding = !wishlist.includes(id);
    updWishlists((prev) => {
      const list = prev[email] || [];
      return { ...prev, [email]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] };
    });
    return adding;
  };

  /* ---------- Orders ---------- */
  const myOrders = orders.filter((o) => o.email === email);

  // address = { name, phone, line1, line2, landmark, city, state, pincode, type }
  // payment = { method, detail, status }  (never store full card numbers or CVV)
  const placeOrder = ({ address, payment }) => {
    if (!email || cartLines.length === 0) return null;
    const now = new Date().toISOString();
    const order = {
      id: "ST" + Date.now().toString().slice(-7),
      email,
      customer: address.name,
      phone: address.phone,
      address,
      payment,
      items: cartLines.map((l) => ({
        name: l.product.name,
        emoji: l.product.emoji,
        size: l.size,
        qty: l.qty,
        unit: l.unit,
      })),
      subtotal,
      delivery,
      total,
      status: 0,
      cancelled: false,
      history: [{ status: 0, at: now }],
      createdAt: now,
    };
    updOrders((prev) => [order, ...prev]);
    updCarts((prev) => ({ ...prev, [email]: [] }));
    return order;
  };

  // admin: move an order to any tracking stage
  const updateOrderStatus = (id, status) =>
    updOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id || o.cancelled) return o; // cancelled orders cannot move forward
        const now = new Date().toISOString();
        const history = o.history.filter((h) => h.status <= status);
        let next = history.length ? history[history.length - 1].status + 1 : 0;
        for (; next <= status; next++) history.push({ status: next, at: now });
        return { ...o, status, history };
      })
    );

  /* ---------- Admin: products ---------- */
  const updateProduct = (id, patch) =>
    updProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const resetProducts = () => updProducts(() => PRODUCTS);

  // admin: add a brand new item (it appears first on the menu) and remove an item
  const addProduct = (data) => {
    const id = Math.max(0, ...products.map((p) => p.id)) + 1;
    updProducts((prev) => [{ ...data, id }, ...prev]);
    return id;
  };

  const removeProduct = (id) => updProducts((prev) => prev.filter((p) => p.id !== id));

  // admin: cancel an order that has not been delivered yet
  const cancelOrder = (id, reason) =>
    updOrders((prev) =>
      prev.map((o) =>
        o.id === id && !o.cancelled && o.status < STATUSES.length - 1
          ? { ...o, cancelled: true, cancelReason: reason, cancelledAt: new Date().toISOString() }
          : o
      )
    );

  return (
    <StoreContext.Provider
      value={{
        products,
        cartLines,
        cartCount,
        subtotal,
        savings,
        delivery,
        total,
        addToCart,
        changeQty,
        removeItem,
        wishlist,
        isWished,
        toggleWishlist,
        orders,
        myOrders,
        placeOrder,
        updateOrderStatus,
        cancelOrder,
        addProduct,
        removeProduct,
        updateProduct,
        resetProducts,
        toast,
        notify,
        selectedId,
        openProduct: (id) => setSelectedId(id),
        closeProduct: () => setSelectedId(null),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
