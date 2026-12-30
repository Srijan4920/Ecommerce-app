import { useState } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { formatPrice } from "../ProductCard.jsx";

// The "Wishlist" tab: saved products with their picture, name and price.
// Each one can be removed, or moved to the shopping cart.

export default function WishlistSection() {
  const { items, loading, loadError, loadWishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [busyId, setBusyId] = useState(null); // product that is being moved or removed

  const handleRemove = async (product) => {
    setBusyId(product._id);
    if (await removeFromWishlist(product._id)) showToast("Removed from wishlist");
    setBusyId(null);
  };

  // Move = add to the cart first, and only if that worked, take it off the wishlist
  const handleMoveToCart = async (product) => {
    setBusyId(product._id);
    if (await addToCart(product)) {
      await removeFromWishlist(product._id);
      showToast(`${product.name} moved to cart`);
    } else {
      showToast("Could not add to cart", "error");
    }
    setBusyId(null);
  };

  if (loading) {
    return (
      <div className="pf-panel" aria-hidden="true">
        <div className="pf-wish-grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton pf-wish-ph" />
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="pf-panel status">
        <p className="error">{loadError}</p>
        <button className="btn btn-primary" onClick={loadWishlist}>
          Try again
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pf-panel status">
        <div className="empty-icon">❤️</div>
        <p>Your wishlist is empty. Tap the heart on any product to save it here.</p>
        <Link to="/" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="pf-panel">
      <h2 className="pf-panel-title">
        My Wishlist <span className="result-count">({items.length})</span>
      </h2>

      <div className="pf-wish-grid">
        {items.map((p) => (
          <article className="pf-wish-card" key={p._id}>
            <Link to={`/product/${p._id}`} className="pf-wish-img">
              <img src={p.image} alt={p.name} loading="lazy" />
            </Link>
            <div className="pf-wish-body">
              <h3>
                <Link to={`/product/${p._id}`}>{p.name}</Link>
              </h3>
              <p className="price">{formatPrice(p.price)}</p>
              <button className="btn btn-primary" disabled={busyId === p._id} onClick={() => handleMoveToCart(p)}>
                🛒 Move to cart
              </button>
              <button className="link-btn pf-link danger" disabled={busyId === p._id} onClick={() => handleRemove(p)}>
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
