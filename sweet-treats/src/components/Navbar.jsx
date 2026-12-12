import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, wishlist } = useStore();
  const navigate = useNavigate();
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (!cartCount) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 400);
    return () => clearTimeout(t);
  }, [cartCount]);

  const isCustomer = user?.role === "user";
  const isAdmin = user?.role === "admin";

  return (
    <nav className="navbar-sweet py-2">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
        <Link to="/" className="brand">
          <span className="bounce">🍭</span> Sweet Treats
        </Link>

        <div className="d-flex align-items-center flex-wrap gap-2 gap-md-3">
          <NavLink to="/" end className="nav-link-sweet">
            Home
          </NavLink>

          {isCustomer && (
            <>
              <NavLink to="/wishlist" className="nav-link-sweet">
                ❤️ Wishlist{wishlist.length > 0 && ` (${wishlist.length})`}
              </NavLink>
              <NavLink to="/orders" className="nav-link-sweet">
                📦 My Orders
              </NavLink>
              <button className="cart-btn" onClick={() => navigate("/cart")}>
                🛒 Cart
                {cartCount > 0 && <span className={"cart-badge " + (bump ? "bump" : "")}>{cartCount}</span>}
              </button>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className="nav-link-sweet">
              🛠️ Dashboard
            </NavLink>
          )}

          <ThemeToggle />

          {user ? (
            <>
              <span className="hello">Hi, {user.name.split(" ")[0]}{isAdmin && " (Admin)"}</span>
              <button
                className="btn-outline-sweet"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline-sweet">
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
