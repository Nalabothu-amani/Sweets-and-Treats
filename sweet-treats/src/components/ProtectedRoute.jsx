import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Only lets the right kind of logged-in person see the page.
// role="user"  -> customers (cart, wishlist, orders)
// role="admin" -> admin dashboard
export default function ProtectedRoute({ role = "user", children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  // logged in but not allowed here (e.g. a customer opening /admin) -> back to Home
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}
