import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import WishlistButton from "./WishlistButton.jsx";

export const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    const ok = await addToCart(product);
    if (ok) {
      showToast(`${product.name} added to cart`);
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    } else {
      showToast("Could not add to cart", "error");
    }
  };

  return (
    <div className="card">
      <div className="card-media">
        <Link to={`/product/${product._id}`} className="card-image">
          <img src={product.image} alt={product.name} loading="lazy" />
          {product.category && <span className="card-tag">{product.category}</span>}
        </Link>
        <WishlistButton product={product} />
      </div>
      <div className="card-body">
        <h3>
          <Link to={`/product/${product._id}`}>{product.name}</Link>
        </h3>
        <p className="price">{formatPrice(product.price)}</p>
        <p className="desc">{product.description}</p>
        <div className="card-actions">
          <Link to={`/product/${product._id}`} className="btn btn-outline">
            Details
          </Link>
          <button className={`btn btn-primary ${added ? "is-added" : ""}`} onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Grey placeholder card shown while products are loading
export function SkeletonCard() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-image skeleton" />
      <div className="card-body">
        <div className="skeleton line w60" />
        <div className="skeleton line w30" />
        <div className="skeleton line w90" />
        <div className="skeleton line w80" />
        <div className="skeleton btn-ph" />
      </div>
    </div>
  );
}
