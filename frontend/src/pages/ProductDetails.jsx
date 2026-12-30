import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ProductCard, { formatPrice } from "../components/ProductCard.jsx";
import WishlistButton from "../components/WishlistButton.jsx";

export default function ProductDetails() {
  const { id } = useParams(); // the :id from the URL /product/:id
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    setQty(1);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(getErrorMessage(err, "Could not load product")))
      .finally(() => setLoading(false));
  }, [id]);

  // "You may also like": other products from the same category
  useEffect(() => {
    if (!product) return;
    api
      .get("/products")
      .then((res) =>
        setRelated(
          res.data.filter((p) => p.category === product.category && p._id !== product._id).slice(0, 4)
        )
      )
      .catch(() => setRelated([]));
  }, [product]);

  if (loading) {
    return (
      <div className="details" aria-hidden="true">
        <div className="skeleton details-image" />
        <div className="details-info">
          <div className="skeleton line w30" />
          <div className="skeleton line w80 tall" />
          <div className="skeleton line w30 tall" />
          <div className="skeleton line w90" />
          <div className="skeleton line w90" />
          <div className="skeleton btn-ph" />
        </div>
      </div>
    );
  }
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
    const ok = await addToCart(product, qty);
    if (ok) {
      showToast(`${qty} × ${product.name} added to cart`);
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    } else {
      showToast("Could not add to cart", "error");
    }
  };

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <span>/</span>
        <span className="current">{product.name}</span>
      </nav>

      <div className="details">
        <img src={product.image} alt={product.name} className="details-image" />
        <div className="details-info">
          <p className="category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.price)}</p>
          <p className="tax-note">Inclusive of all taxes</p>
          <p className="desc full">{product.description}</p>

          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                −
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="Increase quantity">
                +
              </button>
            </div>
            <button
              className={`btn btn-primary btn-large ${added ? "is-added" : ""}`}
              onClick={handleAdd}
            >
              {added ? "Added ✓" : "Add to Cart"}
            </button>
          </div>
          <WishlistButton product={product} variant="full" />

          <ul className="assurances">
            <li>🚚 Fast delivery</li>
            <li>↩️ Easy returns</li>
            <li>🔒 Secure account</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="related">
          <h2 className="section-title">You may also like</h2>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
