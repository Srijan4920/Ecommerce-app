import { useState } from "react";
import { INDIAN_STATES } from "../../data/indianStates.js";

// The form used both to add a new address and to edit an existing one.
//
// Props:
//   initial     - starting values (an empty/prefilled address, or the one being edited)
//   isEditing   - true when editing (changes the title and button text)
//   lockDefault - true when this address must stay the default (it is the only one,
//                 or it already is the default), so the checkbox is ticked and disabled
//   saving      - true while the request is running
//   error       - error text from the server to show at the top
//   onSubmit    - function(formValues) called with the cleaned values
//   onCancel    - function() called when "Cancel" is clicked (leave it out to hide the button)

export default function AddressForm({ initial, isEditing, lockDefault, saving, error, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial);
  const [localError, setLocalError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError("");

    const digits = form.phone.replace(/[\s-]/g, "").replace(/^\+91/, "");
    if (!form.fullName.trim()) return setLocalError("Full name is required");
    if (!/^[6-9]\d{9}$/.test(digits)) return setLocalError("Please enter a valid 10-digit mobile number");
    if (!form.house.trim()) return setLocalError("House / flat number is required");
    if (!form.street.trim()) return setLocalError("Street / area is required");
    if (!form.city.trim()) return setLocalError("City is required");
    if (!form.state) return setLocalError("Please select a state");
    if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) return setLocalError("Please enter a valid 6-digit PIN code");

    onSubmit({ ...form, isDefault: lockDefault ? true : form.isDefault });
  };

  const shownError = localError || error;

  return (
    <form className="pf-panel pf-form" onSubmit={handleSubmit} noValidate>
      <h2 className="pf-panel-title">{isEditing ? "Edit address" : "Add a new address"}</h2>
      {shownError && <p className="error">{shownError}</p>}

      <div className="pf-form-grid">
        <div className="pf-field">
          <label htmlFor="fullName">Full name *</label>
          <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} autoComplete="name" />
        </div>

        <div className="pf-field">
          <label htmlFor="addr-phone">Mobile number *</label>
          <div className="pf-phone-input">
            <span>+91</span>
            <input
              id="addr-phone"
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
          <label htmlFor="house">House / Flat number *</label>
          <input id="house" name="house" placeholder="e.g. Flat 4B, Sunrise Apartments" value={form.house} onChange={handleChange} />
        </div>

        <div className="pf-field">
          <label htmlFor="street">Street / Area *</label>
          <input id="street" name="street" placeholder="e.g. MG Road, Camp" value={form.street} onChange={handleChange} />
        </div>

        <div className="pf-field">
          <label htmlFor="city">City *</label>
          <input id="city" name="city" value={form.city} onChange={handleChange} autoComplete="address-level2" />
        </div>

        <div className="pf-field">
          <label htmlFor="state">State *</label>
          <select id="state" name="state" value={form.state} onChange={handleChange}>
            <option value="">Select state</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="pf-field">
          <label htmlFor="pincode">PIN code *</label>
          <input
            id="pincode"
            name="pincode"
            inputMode="numeric"
            maxLength={6}
            placeholder="6 digits"
            value={form.pincode}
            onChange={handleChange}
            autoComplete="postal-code"
          />
        </div>

        <div className="pf-field">
          <span className="pf-label">Address type</span>
          <div className="pf-radios">
            {["Home", "Work"].map((t) => (
              <label key={t} className="pf-radio">
                <input type="radio" name="type" value={t} checked={form.type === t} onChange={handleChange} />
                {t === "Home" ? "🏠 Home" : "🏢 Work"}
              </label>
            ))}
          </div>
        </div>

        <div className="pf-field full">
          <label className="pf-radio">
            <input
              type="checkbox"
              checked={lockDefault ? true : form.isDefault}
              disabled={lockDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Make this my default delivery address
          </label>
        </div>
      </div>

      <div className="pf-form-actions">
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : isEditing ? "Save changes" : "Save address"}
        </button>
      </div>
    </form>
  );
}
