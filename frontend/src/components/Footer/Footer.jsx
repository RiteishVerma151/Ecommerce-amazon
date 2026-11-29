import { Link } from "react-router";
import styles from "./Footer.module.css";
import { useAuth } from "../../context/useAuth.js";

const Footer = () => {
  const { user, isAuthenticated } = useAuth();

  const role = user?.role;

  const isUser =
    isAuthenticated && role === "user";

  const isSeller =
    isAuthenticated && role === "seller";

  const isAdmin =
    isAuthenticated && role === "admin";

  const isApprovedSeller =
    isSeller &&
    user?.isApprovedByAdmin === true;

  const canUseBuyerFeatures =
    isUser || isSeller;

  return (
    <footer className={styles.footer}>
      <div className={styles.backToTop}>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();

            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
        >
          Back to top
        </a>
      </div>

      <div className={styles.footerLinks}>
        <div>
          <h3>Shop With Us</h3>

          <Link to="/">Home</Link>

          <Link to="/products">
            Browse All Products
          </Link>

          <Link to="/products">
            Explore Categories
          </Link>

          {!isAuthenticated && (
            <Link to="/auth">Sign In</Link>
          )}
        </div>

        {canUseBuyerFeatures && (
          <div>
            <h3>Your Shopping</h3>

            <Link to="/cart">Shopping Cart</Link>

            <Link to="/orders">Your Orders</Link>

            <Link to="/addresses">
              Saved Addresses
            </Link>

            <Link to="/profile">Your Profile</Link>
          </div>
        )}

        {isApprovedSeller && (
          <div>
            <h3>Sell With Us</h3>

            <Link to="/seller/dashboard">
              Seller Dashboard
            </Link>

            <Link to="/seller/products">
              Manage Products
            </Link>

            <Link to="/products/create">
              Create Product
            </Link>

            <Link to="/seller/orders">
              Seller Orders
            </Link>
          </div>
        )}

        {isAdmin && (
          <div>
            <h3>Administration</h3>

            <Link to="/admin/dashboard">
              Admin Dashboard
            </Link>

            <Link to="/sellers">
              Manage Sellers
            </Link>

            <Link to="/admin/products">
              Manage Products
            </Link>
          </div>
        )}

        <div>
          <h3>Account & Security</h3>

          {isAuthenticated ? (
            <>
              <Link to="/profile">
                Your Profile
              </Link>

              <Link to="/login-security">
                Login & Security
              </Link>

              {canUseBuyerFeatures && (
                <Link to="/addresses">
                  Manage Addresses
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/auth">Sign In</Link>

              <Link to="/auth">
                Create Account
              </Link>
            </>
          )}

          {isUser && (
            <Link to="/auth">
              Start Selling
            </Link>
          )}
        </div>
      </div>

      <div className={styles.footerBottom}>
        <p>
          © {new Date().getFullYear()} BazaarNext.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;