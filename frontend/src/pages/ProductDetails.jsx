import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../components/ProductCard.jsx";

export default function ProductDetails() {
  const { id } = useParams(); // the :id from the URL /product/:id
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load product")))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="status">Loading product...</p>;
  if (error) {
    return (
      <div className="status">
        <p className="error">{error}</p>
        <Link to="/" className="btn btn-primary">
          Back to products
        </Link>
      </div>
    );
  }

  const handleAdd = async () => {
    await addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <>
      <Link to="/" className="back-link">
        ← Back to products
      </Link>
      <div className="details">
        <img src={product.image} alt={product.name} className="details-image" />
        <div className="details-info">
          <p className="category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.price)}</p>
          <p className="desc full">{product.description}</p>
          <button className="btn btn-primary btn-large" onClick={handleAdd}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </>
  );
}
