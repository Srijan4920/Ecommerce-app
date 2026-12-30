import { formatPhone } from "../../utils/profileFormat.js";

// Lets the user pick ONE of their saved addresses (radio-button cards).
//
// Props:
//   addresses   - the saved addresses from the server
//   selectedId  - _id of the address that is currently selected
//   onSelect    - function(id) called when the user picks an address
//   onAddNew    - function() called when "+ Add a new address" is clicked
//   canAddMore  - false once the user has reached the address limit
//   onContinue  - function() called when "Deliver to this address" is clicked

export default function AddressPicker({ addresses, selectedId, onSelect, onAddNew, canAddMore, onContinue }) {
  return (
    <div className="co-panel">
      <h2 className="co-title">Choose a delivery address</h2>

      <div className="co-address-list" role="radiogroup" aria-label="Saved addresses">
        {addresses.map((a) => {
          const selected = a._id === selectedId;
          return (
            <label key={a._id} className={`co-address ${selected ? "selected" : ""}`}>
              <input
                type="radio"
                name="deliveryAddress"
                value={a._id}
                checked={selected}
                onChange={() => onSelect(a._id)}
              />
              <div className="co-address-body">
                <div className="co-address-top">
                  <strong>{a.fullName}</strong>
                  <span className="pf-chip">{a.type === "Home" ? "🏠 Home" : "🏢 Work"}</span>
                  {a.isDefault && <span className="pf-chip default">✓ Default</span>}
                </div>
                <p>
                  {a.house}, {a.street}
                  <br />
                  {a.city}, {a.state} - {a.pincode}
                </p>
                <p className="co-address-phone">📞 {formatPhone(a.phone)}</p>
              </div>
            </label>
          );
        })}
      </div>

      {canAddMore ? (
        <button className="co-add-btn" onClick={onAddNew}>
          + Add a new address
        </button>
      ) : (
        <p className="co-limit-note">You have saved the maximum of 10 addresses.</p>
      )}

      <button className="btn btn-primary btn-large" onClick={onContinue} disabled={!selectedId}>
        Deliver to this address
      </button>
    </div>
  );
}
