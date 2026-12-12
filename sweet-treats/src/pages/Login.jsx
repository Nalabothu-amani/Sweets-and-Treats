import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import Sprinkles from "../components/Sprinkles";

export default function Login() {
  const { login } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const res = login(form.email, form.password);
    if (!res.ok) return setError(res.error);
    if (res.role === "admin") {
      notify("Welcome, Admin 🛠️");
      return navigate("/admin", { replace: true });
    }
    notify("Welcome back! 🍰");
    navigate(state?.from || "/", { replace: true });
  };

  return (
    <div className="auth-wrap">
      <Sprinkles count={18} />
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-emoji">🍰</div>
        <h2>Welcome back</h2>
        <p className="opacity-75">Login to continue.</p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <label>Email</label>
        <input type="email" className="form-control" required value={form.email} onChange={set("email")} />
        <label>Password</label>
        <input type="password" className="form-control" required value={form.password} onChange={set("password")} />

        <button className="btn btn-sweet w-100 mt-4" type="submit">
          Login
        </button>
        <p className="mt-3 mb-0 text-center">
          New here?{" "}
          <Link to="/register" state={state} className="auth-link">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
