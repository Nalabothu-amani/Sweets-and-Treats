import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import Sprinkles from "../components/Sprinkles";

export default function Register() {
  const { register } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    const res = register(form);
    if (!res.ok) return setError(res.error);
    notify("Account created! Let's shop 🍩");
    navigate(state?.from || "/", { replace: true });
  };

  return (
    <div className="auth-wrap">
      <Sprinkles count={18} />
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-emoji">🧁</div>
        <h2>Join Sweet Treats</h2>
        <p className="opacity-75">Create an account to order your favourite sweets.</p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <label>Full name</label>
        <input className="form-control" required value={form.name} onChange={set("name")} />
        <label>Email</label>
        <input type="email" className="form-control" required value={form.email} onChange={set("email")} />
        <label>Password</label>
        <input type="password" className="form-control" required value={form.password} onChange={set("password")} />

        <button className="btn btn-sweet w-100 mt-4" type="submit">
          Create account
        </button>
        <p className="mt-3 mb-0 text-center">
          Already have an account?{" "}
          <Link to="/login" state={state} className="auth-link">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
