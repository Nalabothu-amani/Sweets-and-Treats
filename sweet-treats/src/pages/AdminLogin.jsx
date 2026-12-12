import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ADMIN, useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const res = adminLogin(form.email, form.password);
    if (!res.ok) return setError(res.error);
    notify("Welcome, Admin 🛠️");
    navigate("/admin", { replace: true });
  };

  return (
    <div className="auth-wrap admin-bg">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-emoji">🛠️</div>
        <h2>Admin Portal</h2>
        <p className="opacity-75">Manage orders, offers and customers.</p>

        <div className="demo-box">
          Demo login:
          <br />
          <b>{ADMIN.email}</b> / <b>{ADMIN.password}</b>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <label>Admin email</label>
        <input type="email" className="form-control" required value={form.email} onChange={set("email")} />
        <label>Password</label>
        <input type="password" className="form-control" required value={form.password} onChange={set("password")} />

        <button className="btn btn-sweet w-100 mt-4" type="submit">
          Login as Admin
        </button>
        <p className="mt-3 mb-0 text-center small">
          <Link to="/login" className="auth-link">
            ← Customer login
          </Link>
        </p>
      </form>
    </div>
  );
}
