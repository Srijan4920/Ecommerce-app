import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import SearchBox from "./SearchBox.jsx";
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

        <SearchBox />

        <nav className="nav-links">
          {user ? (
            <>
              <Link to="/profile" className="nav-user" title="My account">
                <span className="nav-avatar" aria-hidden="true">
                  {user.name[0].toUpperCase()}
                </span>
                <span className="nav-name">{user.name.split(" ")[0]}</span>
              </Link>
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
          <Link to="/cart" className="cart-link" aria-label="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
            <span className="cart-label">Cart</span>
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
