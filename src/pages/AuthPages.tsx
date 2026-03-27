import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store";
import { loginAsync, registerAsync } from "../store/slices/authSlice";
import { showToast } from "../store/slices/uiSlice";

export function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.auth.loading);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const result = await dispatch(loginAsync({ email, password }));
    if (loginAsync.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Login successful." }));
      navigate("/");
      return;
    }
    dispatch(showToast({ type: "error", message: String(result.payload ?? "Invalid email or password.") }));
  };

  return (
    <div className="auth-container">
      <div className="auth-card card">
        <h2 className="auth-title">Welcome Back</h2>
        <form onSubmit={onSubmit} className="card-body">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--primary)", fontWeight: 500 }}>
              Sign up
            </Link>
          </p>
          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Not verified? Use the resend verification link after signup.
          </p>
        </form>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loading = useAppSelector((state) => state.auth.loading);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    const result = await dispatch(registerAsync({ name, email, password, role: "customer" }));
    if (registerAsync.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Signup successful. Verify email before login." }));
      navigate("/login");
      return;
    }
    dispatch(showToast({ type: "error", message: String(result.payload ?? "Registration failed.") }));
  };

  return (
    <div className="auth-container">
      <div className="auth-card card">
        <h2 className="auth-title">Sign up</h2>
        <form onSubmit={onSubmit} className="card-body">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input placeholder="John Doe" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--primary)", fontWeight: 500 }}>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
