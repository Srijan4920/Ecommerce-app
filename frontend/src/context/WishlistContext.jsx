import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";

// Keeps the logged-in user's wishlist in one place, so every heart button on the
// site (product cards, product page) and the Wishlist tab always agree.

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [items, setItems] = useState([]); // full product objects
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadWishlist = () => {
    setLoading(true);
    setLoadError("");
    api
      .get("/wishlist")
      .then((res) => setItems(res.data.items || []))
      .catch((err) => setLoadError(getErrorMessage(err, "Could not load your wishlist")))
      .finally(() => setLoading(false));
  };

  // Load when someone logs in; empty it when they log out
  useEffect(() => {
    if (user) loadWishlist();
    else {
      setItems([]);
      setLoadError("");
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // a Set of ids makes "is this product saved?" instant
  const savedIds = useMemo(() => new Set(items.map((p) => p._id)), [items]);
  const isWishlisted = (productId) => savedIds.has(productId);

  const addToWishlist = async (product) => {
    try {
      const res = await api.post(`/wishlist/${product._id}`);
      setItems(res.data.items || []);
      return true;
    } catch (err) {
      showToast(getErrorMessage(err, "Could not save to your wishlist"), "error");
      return false;
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const res = await api.delete(`/wishlist/${productId}`);
      setItems(res.data.items || []);
      return true;
    } catch (err) {
      showToast(getErrorMessage(err, "Could not remove from your wishlist"), "error");
      return false;
    }
  };

  // The heart button: save if not saved, remove if saved.
  // Guests are sent to log in first and brought back afterwards.
  const toggleWishlist = async (product) => {
    if (!user) {
      showToast("Please log in to use your wishlist", "error");
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    if (isWishlisted(product._id)) {
      if (await removeFromWishlist(product._id)) showToast("Removed from wishlist");
    } else if (await addToWishlist(product)) {
      showToast("Saved to wishlist");
    }
  };

  return (
    <WishlistContext.Provider
      value={{ items, loading, loadError, loadWishlist, isWishlisted, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
