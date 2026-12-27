import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

// Change this list if you add products in new categories.
// The names must match the "category" field of your products exactly.
const CATEGORIES = ["Electronics", "Fashion", "Home", "Fitness", "Stationery"];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeCategory = location.pathname === "/" ? searchParams.get("category") || "" : null;
  const [query, setQuery] = useState(searchParams.get("search") || "");

  // Keep the search box in sync with the address bar (e.g. after clicking a category)
  useEffect(() => {
    setQuery(location.pathname === "/" ? searchParams.get("search") || "" : "");
  }, [location.pathname, searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    const text = params.toString();
    navigate(text ? `/?${text}` : "/");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          Shop<span>Easy</span>
        </Link>

        <form className="search-form" onSubmit={handleSearch} role="search">
          <input
            type="search"
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit">Search</button>
        </form>

        <nav className="nav-links">
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
              <button className="link-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign up</Link>
            </>
          )}
          <Link to="/cart" className="cart-link">
            Cart
            {totalItems > 0 && <span className="badge">{totalItems}</span>}
          </Link>
        </nav>
      </div>

      <div className="category-bar">
        <div className="category-bar-inner">
          <Link to="/" className={activeCategory === "" ? "active" : ""}>
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to={`/?category=${encodeURIComponent(c)}`}
              className={activeCategory === c ? "active" : ""}
            >
              {c}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}