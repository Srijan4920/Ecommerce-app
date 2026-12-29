import { createContext, useContext, useEffect, useRef, useState } from "react";
import api from "../services/api.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

// Cart items look like: { product: { _id, name, price, image, ... }, quantity }
const readLocalCart = () => {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState(readLocalCart);
  const [cartError, setCartError] = useState("");
  const loadedFor = useRef(null); // remembers which user's cart is loaded

  // Guests: keep the cart in localStorage so it survives a refresh.
  useEffect(() => {
    if (!user) localStorage.setItem("cart", JSON.stringify(items));
  }, [items, user]);

  // When the user logs in: push the guest cart to the server, then load the server cart.
  // When the user logs out: go back to an empty guest cart.
  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      if (loadedFor.current) {
        setItems([]);
        localStorage.removeItem("cart");
      }
      loadedFor.current = null;
      return;
    }

    if (loadedFor.current === user.id) return;
    loadedFor.current = user.id;

    (async () => {
      try {
        const guestItems = readLocalCart();
        for (const item of guestItems) {
          await api.post("/cart", { productId: item.product._id, quantity: item.quantity });
        }
        localStorage.removeItem("cart");
        const res = await api.get("/cart");
        setItems(res.data.items);
      } catch {
        setCartError("Could not load your saved cart");
      }
    })();
  }, [user, authLoading]);

  // Every action updates the screen right away for guests,
  // and asks the server first for logged-in users.
  const run = async (serverCall, localUpdate) => {
    setCartError("");
    if (!user) {
      setItems(localUpdate);
      return true;
    }
    try {
      const res = await serverCall();
      setItems(res.data.items);
      return true;
    } catch (err) {
      setCartError(err.response?.data?.error || "Cart update failed");
      return false; // lets the caller know the update failed
    }
  };

  const addToCart = (product, quantity = 1) =>
    run(
      () => api.post("/cart", { productId: product._id, quantity }),
      (prev) => {
        const found = prev.find((i) => i.product._id === product._id);
        if (found) {
          return prev.map((i) =>
            i.product._id === product._id ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { product, quantity }];
      }
    );

  const setQuantity = (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    return run(
      () => api.put(`/cart/${productId}`, { quantity }),
      (prev) => prev.map((i) => (i.product._id === productId ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = (productId) =>
    run(
      () => api.delete(`/cart/${productId}`),
      (prev) => prev.filter((i) => i.product._id !== productId)
    );

  // Called after an order is placed (the backend already emptied the server cart)
  const clearCartLocal = () => {
    setItems([]);
    localStorage.removeItem("cart");
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        cartError,
        addToCart,
        setQuantity,
        removeFromCart,
        clearCartLocal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
