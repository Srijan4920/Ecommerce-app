import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api.js";
import ProductCard, { SkeletonCard } from "../components/ProductCard.jsx";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "low", label: "Price: Low to High" },
  { value: "high", label: "Price: High to Low" },
  { value: "az", label: "Name: A to Z" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("featured");
  const [searchParams] = useSearchParams();

  // The navbar puts the chosen category / search text in the address bar:
  //   /?category=Fashion   or   /?search=lamp
  const category = searchParams.get("category") || "";
  const search = (searchParams.get("search") || "").trim();
  const isFiltering = Boolean(category || search);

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

  // Category tiles: one per category, using the first product's photo
  const categoryTiles = useMemo(() => {
    const seen = new Map();
    products.forEach((p) => {
      if (p.category && !seen.has(p.category)) seen.set(p.category, p.image);
    });
    return [...seen.entries()].map(([name, image]) => ({ name, image }));
  }, [products]);

  // Filter, then sort, the products we already loaded
  const visible = useMemo(() => {
    const text = search.toLowerCase();
    const list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!text ||
          p.name.toLowerCase().includes(text) ||
          (p.description || "").toLowerCase().includes(text))
    );
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, category, search, sort]);

  const scrollToProducts = () =>
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });

  let title = "All Products";
  if (search) title = `Results for "${search}"`;
  else if (category) title = category;

  return (
    <>
      {/* Hero banner + extras only on the plain home page */}
      {!isFiltering && (
        <>
          <section className="hero">
            <div className="hero-text">
              <p className="hero-eyebrow">New season, new picks</p>
              <h1>Everything you need, delivered to your door.</h1>
              <p className="hero-sub">
                Electronics, fashion, home and fitness essentials, all in one simple store.
              </p>
              <button className="btn btn-primary btn-hero" onClick={scrollToProducts}>
                Shop now
              </button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <span>🛍️</span>
            </div>
          </section>

          <section className="perks" aria-label="Store benefits">
            <div className="perk">
              <span className="perk-icon">🚚</span>
              <div>
                <strong>Fast delivery</strong>
                <small>Quick dispatch on every order</small>
              </div>
            </div>
            <div className="perk">
              <span className="perk-icon">↩️</span>
              <div>
                <strong>Easy returns</strong>
                <small>Hassle-free return policy</small>
              </div>
            </div>
            <div className="perk">
              <span className="perk-icon">🔒</span>
              <div>
                <strong>Secure login</strong>
                <small>Passwords are always hashed</small>
              </div>
            </div>
          </section>

          {categoryTiles.length > 0 && (
            <section>
              <h2 className="section-title">Shop by category</h2>
              <div className="tiles">
                {categoryTiles.map((c) => (
                  <Link key={c.name} to={`/?category=${encodeURIComponent(c.name)}`} className="tile">
                    <img src={c.image} alt="" loading="lazy" />
                    <span>{c.name}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section id="products" className="products-section">
        <div className="products-head">
          <h2 className="section-title">
            {title} {!loading && !error && <span className="result-count">({visible.length})</span>}
          </h2>
          {!loading && !error && visible.length > 1 && (
            <label className="sort">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {loading ? (
          <>
            <div className="grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
            <p className="status small">
              The first load can take up to a minute while the free server wakes up.
            </p>
          </>
        ) : error ? (
          <div className="status">
            <p className="error">{error}</p>
            <button className="btn btn-primary" onClick={loadProducts}>
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <p className="status">No products yet. Run the seed script on the backend.</p>
        ) : visible.length === 0 ? (
          <div className="status">
            <div className="empty-icon">🔍</div>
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
      </section>
    </>
  );
}
