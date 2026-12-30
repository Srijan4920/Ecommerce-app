import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatPrice } from "../components/ProductCard.jsx";
import CheckoutSteps from "../components/checkout/CheckoutSteps.jsx";
import AddressPicker from "../components/checkout/AddressPicker.jsx";
import AddressForm from "../components/profile/AddressForm.jsx";
import { formatPhone } from "../utils/profileFormat.js";
import "../components/checkout/checkout.css";

// Checkout in two steps:
//   Step 1 - choose a delivery address (loaded from the user's saved addresses)
//   Step 2 - review the order and place it

const MAX_ADDRESSES = 10; // same limit as the backend

export default function Checkout() {
  const { items, totalPrice, clearCartLocal } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);

  // saved addresses
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [addressError, setAddressError] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // adding a new address without leaving checkout
  const [adding, setAdding] = useState(false); // is the "new address" form open?
  const [savingAddress, setSavingAddress] = useState(false);
  const [formError, setFormError] = useState("");

  // placing the order
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null); // set after a successful order

  const loadAddresses = () => {
    setLoadingAddresses(true);
    setAddressError("");
    api
      .get("/addresses")
      .then((res) => {
        const list = res.data.addresses;
        setAddresses(list);
        // pre-select the default address (or the first one)
        const preferred = list.find((a) => a.isDefault) || list[0];
        setSelectedId(preferred ? preferred._id : null);
      })
      .catch((err) => setAddressError(getErrorMessage(err, "Could not load your saved addresses")))
      .finally(() => setLoadingAddresses(false));
  };

  useEffect(loadAddresses, []);

  // Save the new address, then select it automatically
  const handleSaveAddress = async (values) => {
    setSavingAddress(true);
    setFormError("");
    try {
      const res = await api.post("/addresses", values);
      const list = res.data.addresses;
      const knownIds = new Set(addresses.map((a) => a._id));
      const added = list.find((a) => !knownIds.has(a._id)); // the one we did not have before
      setAddresses(list);
      if (added) setSelectedId(added._id);
      setAdding(false);
      showToast("Address saved");
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save the address"));
    } finally {
      setSavingAddress(false);
    }
  };

  const openAddForm = () => {
    setFormError("");
    setAdding(true);
  };

  const selectedAddress = addresses.find((a) => a._id === selectedId);

  // ---------- Order confirmation screen ----------
  if (order) {
    return (
      <div className="status success-box">
        <h1>🎉 Order placed!</h1>
        <p>Thank you, {selectedAddress?.fullName}. Your order has been received.</p>
        <p>
          Order ID: <strong>{order.orderId}</strong>
        </p>
        <p>
          Total: <strong>{formatPrice(order.total)}</strong> (dummy order, no payment taken)
        </p>
        <Link to="/profile?tab=orders" className="btn btn-primary">
          View my orders
        </Link>{" "}
        <Link to="/" className="btn btn-outline">
          Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="status">
        <h1>Your cart is empty</h1>
        <Link to="/" className="btn btn-primary">
          Go shopping
        </Link>
      </div>
    );
  }

  // Place the order.
  // NOTE: for now we send the chosen address as name / phone / address text, which is what
  // the backend accepts today. In sub-step 3 this changes to sending just the address id.
  const handlePlaceOrder = async () => {
    setError("");
    setSubmitting(true);
    try {
      const a = selectedAddress;
      const res = await api.post("/orders", {
        name: a.fullName,
        phone: a.phone,
        address: `${a.house}, ${a.street}, ${a.city}, ${a.state} - ${a.pincode}`,
      });
      clearCartLocal();
      setOrder(res.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not place order"));
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Step 1: choose an address ----------
  const renderStepOne = () => {
    if (loadingAddresses) {
      return (
        <div className="co-panel" aria-hidden="true">
          <div className="skeleton line w30 tall" />
          <div className="skeleton co-address-ph" />
          <div className="skeleton co-address-ph" />
        </div>
      );
    }
    if (addressError) {
      return (
        <div className="co-panel status">
          <p className="error">{addressError}</p>
          <button className="btn btn-primary" onClick={loadAddresses}>
            Try again
          </button>
        </div>
      );
    }

    // The new-address form: opened by the user, or shown straight away when there are no addresses
    if (adding || addresses.length === 0) {
      return (
        <AddressForm
          initial={{
            // start with the account's name and mobile number to save typing
            fullName: user.name,
            phone: user.phone || "",
            house: "",
            street: "",
            city: "",
            state: "",
            pincode: "",
            type: "Home",
            isDefault: false,
          }}
          isEditing={false}
          lockDefault={addresses.length === 0} // the first address is always the default
          saving={savingAddress}
          error={formError}
          onSubmit={handleSaveAddress}
          onCancel={addresses.length > 0 ? () => setAdding(false) : undefined}
        />
      );
    }

    return (
      <AddressPicker
        addresses={addresses}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAddNew={openAddForm}
        canAddMore={addresses.length < MAX_ADDRESSES}
        onContinue={() => setStep(2)}
      />
    );
  };

  // ---------- Step 2: review and place the order ----------
  const renderStepTwo = () => (
    <div className="co-panel">
      <h2 className="co-title">Review your order</h2>
      {error && <p className="error">{error}</p>}

      <div className="co-review-address">
        <div>
          <small>Delivering to</small>
          <strong>{selectedAddress.fullName}</strong>
          <p>
            {selectedAddress.house}, {selectedAddress.street}
            <br />
            {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
            <br />
            📞 {formatPhone(selectedAddress.phone)}
          </p>
        </div>
        <button className="link-btn pf-link" onClick={() => setStep(1)} disabled={submitting}>
          Change
        </button>
      </div>

      <button className="btn btn-primary btn-large" onClick={handlePlaceOrder} disabled={submitting}>
        {submitting ? "Placing order..." : "Place Order"}
      </button>
      <p className="form-note">No real payment is taken. This is a demo.</p>
    </div>
  );

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <CheckoutSteps step={step} />

      <div className="cart-layout">
        {step === 1 || !selectedAddress ? renderStepOne() : renderStepTwo()}

        <aside className="summary">
          <h2>Order Summary</h2>
          {items.map(({ product, quantity }) => (
            <div className="summary-row" key={product._id}>
              <span>
                {product.name} × {quantity}
              </span>
              <span>{formatPrice(product.price * quantity)}</span>
            </div>
          ))}
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </aside>
      </div>
    </>
  );
}
