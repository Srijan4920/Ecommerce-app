import { useState } from "react";
import api, { getErrorMessage } from "../../services/api.js";
import { useToast } from "../../context/ToastContext.jsx";

// "Change password" card: current password + new password (typed twice).

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function ChangePasswordForm() {
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      return setError("Please fill in all three fields");
    }
    if (form.newPassword.length < 6) return setError("New password must be at least 6 characters");
    if (form.newPassword !== form.confirmPassword) return setError("The new passwords do not match");
    if (form.newPassword === form.currentPassword) {
      return setError("The new password must be different from the current one");
    }

    setSaving(true);
    try {
      await api.put("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(EMPTY); // never keep passwords sitting in the form
      showToast("Password changed");
    } catch (err) {
      setError(getErrorMessage(err, "Could not change the password"));
    } finally {
      setSaving(false);
    }
  };

  const type = showPasswords ? "text" : "password";

  return (
    <form className="pf-panel pf-setting" onSubmit={handleSubmit} noValidate>
      <h2 className="pf-panel-title">🔒 Change password</h2>
      {error && <p className="error">{error}</p>}

      <div className="pf-form-grid single">
        <div className="pf-field">
          <label htmlFor="currentPassword">Current password</label>
          <input id="currentPassword" name="currentPassword" type={type} value={form.currentPassword} onChange={handleChange} autoComplete="current-password" />
        </div>
        <div className="pf-field">
          <label htmlFor="newPassword">New password</label>
          <input id="newPassword" name="newPassword" type={type} value={form.newPassword} onChange={handleChange} autoComplete="new-password" />
          <small className="pf-hint">At least 6 characters</small>
        </div>
        <div className="pf-field">
          <label htmlFor="confirmPassword">Confirm new password</label>
          <input id="confirmPassword" name="confirmPassword" type={type} value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
        </div>
      </div>

      <label className="pf-radio pf-show-pass">
        <input type="checkbox" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} />
        Show passwords
      </label>

      <div className="pf-form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Updating..." : "Update password"}
        </button>
      </div>
    </form>
  );
}
