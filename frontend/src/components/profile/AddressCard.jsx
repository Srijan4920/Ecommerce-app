import { useState } from "react";
import { formatPhone } from "../../utils/profileFormat.js";

// One saved address shown as a card, with Edit / Delete / Set as default.
//
// Props:
//   address        - the address object from the server
//   busy           - true while a request is running (disables the buttons)
//   onEdit         - function(address)
//   onDelete       - function(address)
//   onSetDefault   - function(address)

export default function AddressCard({ address, busy, onEdit, onDelete, onSetDefault }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { fullName, phone, house, street, city, state, pincode, type, isDefault } = address;

  return (
    <article className={`pf-address ${isDefault ? "is-default" : ""}`}>
      <div className="pf-address-top">
        <span className={`pf-chip type-${type.toLowerCase()}`}>{type === "Home" ? "🏠 Home" : "🏢 Work"}</span>
        {isDefault && <span className="pf-chip default">✓ Default</span>}
      </div>

      <h3>{fullName}</h3>
      <p className="pf-address-lines">
        {house}, {street}
        <br />
        {city}, {state} - {pincode}
      </p>
      <p className="pf-address-phone">📞 {formatPhone(phone)}</p>

      {confirmingDelete ? (
        <div className="pf-confirm">
          <span>Delete this address?</span>
          <button
            className="btn pf-btn-danger"
            disabled={busy}
            onClick={() => {
              onDelete(address);
              setConfirmingDelete(false);
            }}
          >
            Yes, delete
          </button>
          <button className="btn btn-outline" onClick={() => setConfirmingDelete(false)}>
            Keep
          </button>
        </div>
      ) : (
        <div className="pf-address-actions">
          <button className="link-btn pf-link" disabled={busy} onClick={() => onEdit(address)}>
            Edit
          </button>
          <button className="link-btn pf-link danger" disabled={busy} onClick={() => setConfirmingDelete(true)}>
            Delete
          </button>
          {!isDefault && (
            <button className="link-btn pf-link" disabled={busy} onClick={() => onSetDefault(address)}>
              Set as default
            </button>
          )}
        </div>
      )}
    </article>
  );
}
