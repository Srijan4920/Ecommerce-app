import { useWishlist } from "../context/WishlistContext.jsx";
import "./wishlist.css";

// The heart button. Two looks:
//   variant="icon"  -> a round heart on top of a product picture (product cards)
//   variant="full"  -> a normal button with text (product page)
export default function WishlistButton({ product, variant = "icon" }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product._id);

  if (variant === "full") {
    return (
      <button
        className={`btn btn-outline wish-full ${saved ? "saved" : ""}`}
        onClick={() => toggleWishlist(product)}
        aria-pressed={saved}
      >
        {saved ? "♥ Saved to wishlist" : "♡ Add to wishlist"}
      </button>
    );
  }

  return (
    <button
      className={`wish-btn ${saved ? "saved" : ""}`}
      onClick={() => toggleWishlist(product)}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      title={saved ? "Remove from wishlist" : "Add to wishlist"}
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}
