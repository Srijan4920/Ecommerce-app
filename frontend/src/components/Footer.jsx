import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="logo">
            Shop<span>Easy</span>
          </Link>
          <p>A simple online store built with React, Express and MongoDB.</p>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/">All products</Link>
          <Link to="/cart">Your cart</Link>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/profile">My account</Link>
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign up</Link>
        </div>

        <div className="footer-col">
          <h4>Project</h4>
          <a href="https://github.com/Srijan4920/Ecommerce-app" target="_blank" rel="noreferrer">
            GitHub repository
          </a>
          <span>Demo store, no real payments</span>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} ShopEasy · Built by Srijan Paul for the Skill Turtle Builder Challenge
      </div>
    </footer>
  );
}
