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
import OrderReview from "../components/checkout/OrderReview.jsx";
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
        {selectedAddress && (
          <p>
            Delivering to {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
          </p>
        )}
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

  // Place the order. We send only the id of the chosen address: the server looks the
  // address up and works out the total from the cart itself, so neither can be faked.
  const handlePlaceOrder = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/orders", { addressId: selectedId });
      clearCartLocal();
      setOrder(res.data);
    } catch (err) {
      const message = getErrorMessage(err, "Could not place order");
      if (err.response?.status === 404) {
        // the address no longer exists (maybe deleted in another tab): go and pick again
        showToast(message, "error");
        setStep(1);
        loadAddresses();
      } else {
        setError(message);
      }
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

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <CheckoutSteps step={step} />

      <div className="cart-layout">
        {step === 1 || !selectedAddress ? (
          renderStepOne()
        ) : (
          <OrderReview
            items={items}
            address={selectedAddress}
            onChange={() => setStep(1)}
            onPlace={handlePlaceOrder}
            submitting={submitting}
            error={error}
          />
        )}

        <aside className="summary">
          {step === 2 && selectedAddress ? (
            <>
              <h2>Price details</h2>
              <div className="summary-row">
                <span>Items ({items.reduce((sum, i) => sum + i.quantity, 0)})</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
            </>
          ) : (
            <>
              <h2>Order Summary</h2>
              {items.map(({ product, quantity }) => (
                <div className="summary-row" key={product._id}>
                  <span>
                    {product.name} × {quantity}
                  </span>
                  <span>{formatPrice(product.price * quantity)}</span>
                </div>
              ))}
            </>
          )}
          <div className="summary-row total">
            <span>{step === 2 && selectedAddress ? "Order total" : "Total"}</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </aside>
      </div>
    </>
  );
}
