import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !password) return setError("Please fill in all fields");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    setSubmitting(true);
    try {
      await signup(name.trim(), email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Signup failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-box" onSubmit={handleSubmit}>
      <h1>Create account</h1>
      {error && <p className="error">{error}</p>}

      <label>Name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />

      <label>Email</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />

      <label>Password (min 6 characters)</label>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
      />

      <button className="btn btn-primary btn-large" disabled={submitting}>
        {submitting ? "Creating account..." : "Sign up"}
      </button>
      <p className="form-note">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </form>
  );
}
