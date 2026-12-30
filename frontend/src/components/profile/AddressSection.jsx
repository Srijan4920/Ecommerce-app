import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import AddressCard from "./AddressCard.jsx";
import AddressForm from "./AddressForm.jsx";

// The "Addresses" tab: lists saved addresses and lets the user add, edit,
// delete and choose a default one. All data lives on the server (/api/addresses).

const MAX_ADDRESSES = 10; // same limit as the backend

export default function AddressSection() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false); // a request is running
  const [formError, setFormError] = useState("");

  // null = show the list, "new" = add form, or an address object = edit form
  const [formTarget, setFormTarget] = useState(null);

  const loadAddresses = () => {
    setLoading(true);
    setLoadError("");
    api
      .get("/addresses")
      .then((res) => setAddresses(res.data.addresses))
      .catch((err) => setLoadError(getErrorMessage(err, "Could not load your addresses")))
      .finally(() => setLoading(false));
  };

  useEffect(loadAddresses, []);

  // Run a request, replace the list with the server's answer, and show a message
  const run = async (request, successMessage) => {
    setBusy(true);
    try {
      const res = await request();
      setAddresses(res.data.addresses);
      if (successMessage) showToast(successMessage);
      return true;
    } catch (err) {
      showToast(getErrorMessage(err, "Something went wrong"), "error");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (values) => {
    setBusy(true);
    setFormError("");
    try {
      const isEditing = formTarget !== "new";
      const res = isEditing
        ? await api.put(`/addresses/${formTarget._id}`, values)
        : await api.post("/addresses", values);
      setAddresses(res.data.addresses);
      showToast(isEditing ? "Address updated" : "Address saved");
      setFormTarget(null);
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save the address"));
    } finally {
      setBusy(false);
    }
  };

  const openForm = (target) => {
    setFormError("");
    setFormTarget(target);
  };

  // ---------- Add / edit form ----------
  if (formTarget) {
    const isEditing = formTarget !== "new";
    const initial = isEditing
      ? { ...formTarget, isDefault: formTarget.isDefault }
      : {
          // a new address starts with the account's name and mobile number
          fullName: user.name,
          phone: user.phone || "",
          house: "",
          street: "",
          city: "",
          state: "",
          pincode: "",
          type: "Home",
          isDefault: false,
        };

    return (
      <AddressForm
        initial={initial}
        isEditing={isEditing}
        lockDefault={isEditing ? formTarget.isDefault : addresses.length === 0}
        saving={busy}
        error={formError}
        onSubmit={handleSave}
        onCancel={() => setFormTarget(null)}
      />
    );
  }

  // ---------- List ----------
  return (
    <div className="pf-panel">
      <div className="pf-panel-head">
        <h2 className="pf-panel-title">My Addresses</h2>
        {addresses.length < MAX_ADDRESSES && !loading && !loadError && (
          <button className="btn btn-primary" onClick={() => openForm("new")}>
            + Add address
          </button>
        )}
      </div>

      {loading ? (
        <div className="pf-address-grid" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton pf-address-ph" />
          ))}
        </div>
      ) : loadError ? (
        <div className="status">
          <p className="error">{loadError}</p>
          <button className="btn btn-primary" onClick={loadAddresses}>
            Try again
          </button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="status">
          <div className="empty-icon">📍</div>
          <p>You haven't saved any delivery addresses yet.</p>
          <button className="btn btn-primary" onClick={() => openForm("new")}>
            Add your first address
          </button>
        </div>
      ) : (
        <div className="pf-address-grid">
          {addresses.map((a) => (
            <AddressCard
              key={a._id}
              address={a}
              busy={busy}
              onEdit={openForm}
              onDelete={(addr) => run(() => api.delete(`/addresses/${addr._id}`), "Address deleted")}
              onSetDefault={(addr) => run(() => api.put(`/addresses/${addr._id}/default`), "Default address updated")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
