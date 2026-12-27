import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../services/api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = () => {
    setLoading(true);
    setError("");
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load products")))
      .finally(() => setLoading(false));
  };

  useEffect(loadProducts, []);

  if (loading) {
    return (
      <p className="status">
        Loading products... (the first load can take up to a minute while the free server wakes up)
      </p>
    );
  }

  if (error) {
    return (
      <div className="status">
        <p className="error">{error}</p>
        <button className="btn btn-primary" onClick={loadProducts}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <h1 className="page-title">All Products</h1>
      {products.length === 0 ? (
        <p className="status">No products yet. Run the seed script on the backend.</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}
