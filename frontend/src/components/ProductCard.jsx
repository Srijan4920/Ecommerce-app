import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    await addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="card">
      <Link to={`/product/${product._id}`} className="card-image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)}</p>
        <p className="desc">{product.description}</p>
        <div className="card-actions">
          <Link to={`/product/${product._id}`} className="btn btn-outline">
            View Details
          </Link>
          <button className="btn btn-primary" onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
