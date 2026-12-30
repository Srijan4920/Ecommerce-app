import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { formatDob, formatPhone, GENDER_LABELS } from "../../utils/profileFormat.js";

// Shows the user's personal details, and lets them edit and save them.
//
// Props:
//   startEditing - true when the user arrived by clicking "Edit Profile" in the header
//   onClose      - called when editing finishes (so the page can clear the "edit" flag)

const todayString = () => new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

// Build the form values from the logged-in user
function userToForm(user) {
  const parts = user.name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
    email: user.email || "",
    phone: user.phone || "",
    dateOfBirth: user.dateOfBirth || "",
    gender: user.gender || "",
  };
}

export default function PersonalInfo({ startEditing, onClose }) {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(Boolean(startEditing));
  const [form, setForm] = useState(() => userToForm(user));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // If the user clicks "Edit Profile" in the header while this tab is already open
  useEffect(() => {
    if (startEditing) {
      setForm(userToForm(user));
      setEditing(true);
    }
  }, [startEditing]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = () => {
    setForm(userToForm(user)); // always start from the saved values
    setError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setError("");
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // quick checks in the browser (the server checks again)
    if (!form.firstName.trim()) return setError("First name is required");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Please enter a valid email address");
    const digits = form.phone.replace(/[\s-]/g, "").replace(/^\+91/, "");
    if (digits && !/^[6-9]\d{9}$/.test(digits)) {
      return setError("Please enter a valid 10-digit mobile number");
    }
    if (form.dateOfBirth && form.dateOfBirth > todayString()) {
      return setError("Date of birth cannot be in the future");
    }

    setSaving(true);
    try {
      const res = await api.put("/auth/profile", form);
      updateUser(res.data.user); // header, navbar and this card update instantly
      showToast("Profile updated");
      setEditing(false);
      onClose?.();
    } catch (err) {
      setError(getErrorMessage(err, "Could not update your profile"));
    } finally {
      setSaving(false);
    }
  };

  // ---------- View mode ----------
  if (!editing) {
    const saved = userToForm(user);
    const rows = [
      ["First name", saved.firstName],
      ["Last name", saved.lastName],
      ["Email address", saved.email],
      ["Mobile number", formatPhone(saved.phone)],
      ["Date of birth", formatDob(saved.dateOfBirth)],
      ["Gender", GENDER_LABELS[saved.gender]],
    ];

    return (
      <div className="pf-panel">
        <div className="pf-panel-head">
          <h2 className="pf-panel-title">Personal Information</h2>
          <button className="btn btn-outline" onClick={startEdit}>
            ✏️ Edit
          </button>
        </div>

        <dl className="pf-info-grid">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || <em className="pf-not-set">Not added</em>}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  // ---------- Edit mode ----------
  return (
    <form className="pf-panel pf-form" onSubmit={handleSubmit} noValidate>
      <h2 className="pf-panel-title">Edit Personal Information</h2>
      {error && <p className="error">{error}</p>}

      <div className="pf-form-grid">
        <div className="pf-field">
          <label htmlFor="firstName">First name *</label>
          <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} autoComplete="given-name" />
        </div>

        <div className="pf-field">
          <label htmlFor="lastName">Last name</label>
          <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} autoComplete="family-name" />
        </div>

        <div className="pf-field full">
          <label htmlFor="email">Email address *</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
        </div>

        <div className="pf-field">
          <label htmlFor="phone">Mobile number</label>
          <div className="pf-phone-input">
            <span>+91</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              placeholder="10-digit number"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel-national"
            />
          </div>
        </div>

        <div className="pf-field">
          <label htmlFor="dateOfBirth">Date of birth (optional)</label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" max={todayString()} value={form.dateOfBirth} onChange={handleChange} />
        </div>

        <div className="pf-field full">
          <span className="pf-label">Gender (optional)</span>
          <div className="pf-radios">
            {[
              ["male", "Male"],
              ["female", "Female"],
              ["other", "Other"],
            ].map(([value, label]) => (
              <label key={value} className="pf-radio">
                <input type="radio" name="gender" value={value} checked={form.gender === value} onChange={handleChange} />
                {label}
              </label>
            ))}
            {form.gender && (
              <button type="button" className="link-btn pf-clear" onClick={() => setForm({ ...form, gender: "" })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="pf-form-actions">
        <button type="button" className="btn btn-outline" onClick={cancelEdit} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
