import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

// "Delete account" card (the danger zone). The user must type their password to confirm.
// After deleting, we log out completely and go to the home page.

export default function DeleteAccount() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false); // is the confirmation box showing?
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const close = () => {
    setOpen(false);
    setPassword("");
    setError("");
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!password) return setError("Please enter your password to confirm");

    setDeleting(true);
    setError("");
    try {
      await api.delete("/auth/account", { data: { password } });
      logout(); // clears the token, the user, the cart and the wishlist
      navigate("/", { replace: true });
      showToast("Your account has been deleted");
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete the account"));
      setDeleting(false);
    }
  };

  return (
    <section className="pf-panel pf-setting pf-danger">
      <h2 className="pf-panel-title">⚠️ Delete account</h2>
      <p className="pf-danger-text">
        This permanently deletes your account, saved addresses, wishlist, cart and order history. It cannot be undone.
      </p>

      {!open ? (
        <button className="btn pf-btn-outline-danger" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      ) : (
        <form className="pf-delete-box" onSubmit={handleDelete} noValidate>
          {error && <p className="error">{error}</p>}
          <div className="pf-field">
            <label htmlFor="deletePassword">Enter your password to confirm</label>
            <input
              id="deletePassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              autoFocus
            />
          </div>
          <div className="pf-form-actions">
            <button type="button" className="btn btn-outline" onClick={close} disabled={deleting}>
              Keep my account
            </button>
            <button type="submit" className="btn pf-btn-danger" disabled={deleting}>
              {deleting ? "Deleting..." : "Permanently delete"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
