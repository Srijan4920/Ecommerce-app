import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api.js";
import { formatPrice } from "./ProductCard.jsx";
import { findSuggestions, highlightParts, MIN_LETTERS, normalize } from "../utils/searchSuggestions.js";
import { NO_IMAGE } from "../utils/orderFormat.js";
import "./searchbox.css";

// The search box in the navbar. While you type it recommends matching products
// (and guesses what you meant if you make a typing mistake).
//
//   - click a suggestion          -> opens that product
//   - press Enter / "See all"     -> shows all results on the home page (/?search=...)
//   - arrow keys + Enter          -> pick a suggestion with the keyboard
//   - Escape or click outside     -> closes the list

export default function SearchBox() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [products, setProducts] = useState(null); // null = not downloaded yet
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1); // highlighted row (-1 = none)
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  // Keep the box in sync with the address bar (e.g. after clicking a category)
  useEffect(() => {
    setQuery(location.pathname === "/" ? searchParams.get("search") || "" : "");
  }, [location.pathname, searchParams]);

  // Close the list whenever the page changes
  useEffect(() => setOpen(false), [location.pathname, location.search]);

  // Close the list when the user clicks anywhere outside the search box
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Download the product list once, the first time the user clicks into the box
  const loadProducts = () => {
    if (products !== null) return;
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([])); // no suggestions if it fails; normal search still works
  };

  const { items, fuzzy } = useMemo(
    () => (products ? findSuggestions(products, query) : { items: [], fuzzy: false }),
    [products, query]
  );

  const typedEnough = normalize(query).length >= MIN_LETTERS;
  const showList = open && typedEnough && products !== null;
  const rowCount = items.length + 1; // the suggestions + the "See all results" row

  // ---------- actions ----------
  const runSearch = () => {
    const text = query.trim();
    setOpen(false);
    navigate(text ? `/?search=${encodeURIComponent(text)}` : "/");
  };

  const openProduct = (product) => {
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/product/${product._id}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Enter while a suggestion is highlighted opens it; otherwise it is a normal search
    if (showList && activeIndex >= 0 && activeIndex < items.length) openProduct(items[activeIndex]);
    else runSearch();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") return setOpen(false);
    if (!showList) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % rowCount);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? rowCount - 1 : i - 1));
    } else if (e.key === "Enter" && activeIndex === items.length) {
      e.preventDefault();
      runSearch(); // the "See all results" row is highlighted
    }
  };

  return (
    <form className="search-form" onSubmit={handleSubmit} role="search" ref={boxRef}>
      <input
        ref={inputRef}
        type="search"
        placeholder="Search products..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
          loadProducts();
        }}
        onFocus={() => {
          loadProducts();
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        aria-label="Search products"
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls="search-suggestions"
        aria-activedescendant={activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined}
      />
      <button type="submit">Search</button>

      {showList && (
        <div className="suggestions" id="search-suggestions" role="listbox">
          {items.length === 0 ? (
            <p className="suggestions-empty">No products match “{query.trim()}”</p>
          ) : (
            <>
              {fuzzy && <p className="suggestions-hint">Did you mean:</p>}
              {items.map((p, i) => (
                <div
                  key={p._id}
                  id={`suggestion-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  className={`suggestion ${i === activeIndex ? "active" : ""}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseDown={(e) => e.preventDefault()} // keep the cursor in the box
                  onClick={() => openProduct(p)}
                >
                  <img src={p.image || NO_IMAGE} alt="" />
                  <div className="suggestion-text">
                    <span className="suggestion-name">
                      {highlightParts(p.name, query).map((part, n) =>
                        part.match ? <mark key={n}>{part.text}</mark> : <span key={n}>{part.text}</span>
                      )}
                    </span>
                    <small>in {p.category}</small>
                  </div>
                  <strong>{formatPrice(p.price)}</strong>
                </div>
              ))}
            </>
          )}

          <div
            id={`suggestion-${items.length}`}
            role="option"
            aria-selected={activeIndex === items.length}
            className={`suggestion see-all ${activeIndex === items.length ? "active" : ""}`}
            onMouseEnter={() => setActiveIndex(items.length)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={runSearch}
          >
            🔍 See all results for “{query.trim()}”
          </div>
        </div>
      )}
    </form>
  );
}
