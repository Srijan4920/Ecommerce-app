import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();

  // The navbar puts the chosen category / search text in the address bar:
  //   /?category=Fashion   or   /?search=lamp
  const category = searchParams.get("category") || "";
  const search = (searchParams.get("search") || "").trim();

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

  // Filter the products we already loaded
  const text = search.toLowerCase();
  const visible = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!text ||
        p.name.toLowerCase().includes(text) ||
        (p.description || "").toLowerCase().includes(text))
  );

  let title = "All Products";
  if (search) title = `Results for "${search}"`;
  else if (category) title = category;

  return (
    <>
      <h1 className="page-title">
        {title} <span className="result-count">({visible.length})</span>
      </h1>

      {products.length === 0 ? (
        <p className="status">No products yet. Run the seed script on the backend.</p>
      ) : visible.length === 0 ? (
        <div className="status">
          <p>No products found.</p>
          <Link to="/" className="btn btn-primary">
            Show all products
          </Link>
        </div>
      ) : (
        <div className="grid">
          {visible.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}