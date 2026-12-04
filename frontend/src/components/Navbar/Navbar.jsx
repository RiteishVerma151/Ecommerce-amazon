
import { useState } from "react";
import {
  FaLocationDot,
  FaMagnifyingGlass,
  FaCartShopping,
} from "react-icons/fa6";

import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import styles from "./Navbar.module.css";
import { useAuth } from "../../context/useAuth.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

function Navbar() {
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();
  const [search, setSearch] = useState("");

  const role = user?.role;

  const isUser = isAuthenticated && role === "user";
  const isSeller = isAuthenticated && role === "seller";
  const isAdmin = isAuthenticated && role === "admin";

  const isApprovedSeller =
    isSeller && user?.isApprovedByAdmin === true;

  const isPendingSeller =
    isSeller && user?.isApprovedByAdmin !== true;

  const canUseBuyerFeatures =
    isUser || isApprovedSeller || isPendingSeller;

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/auth");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to logout.")
      );
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const value = search.trim();

    if (!value) {
      navigate("/products");
      return;
    }

    navigate(`/products?search=${encodeURIComponent(value)}`);
  };

  const handleAccountChange = (e) => {
    const value = e.target.value;

    const routes = {
      profile: "/profile",
      orders: "/orders",
      addresses: "/addresses",
      "seller-dashboard": "/seller/dashboard",
      "seller-products": "/seller/products",
      "create-product": "/products/create",
      "seller-orders": "/seller/orders",
      "admin-dashboard": "/admin/dashboard",
      "admin-sellers": "/sellers",
      "admin-products": "/admin/products",
      login: "/auth",
    };

    if (value === "logout") {
      handleLogout();
    } else if (routes[value]) {
      navigate(routes[value]);
    }

    e.target.value = "account";
  };

  const handleSell = () => {
    if (!isAuthenticated || !isApprovedSeller) {
      navigate("/auth");
      return;
    }

    navigate("/seller/dashboard");
  };

  return (
    <header className={styles.header}>
      <nav className={styles.navbar}>
        <div
          className={styles.logo}
          onClick={() => navigate("/")}
        >
          <img
            src="/images/nexora_logo.png"
            alt="Nexora"
          />
        </div>

        <div className={styles.location}>
          <FaLocationDot className={styles.locationIcon} />

          <div className={styles.locationContent}>
            <p>Delivering to</p>
            <h3>India</h3>
          </div>
        </div>

        <form
          className={styles.searchCnt}
          onSubmit={handleSearch}
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for products, brands and more..."
          />

          <button type="submit" aria-label="Search">
            <FaMagnifyingGlass />
          </button>
        </form>

        <div className={styles.acc}>
          <p>
            {isAuthenticated
              ? `Welcome, ${user?.name || "User"}`
              : "Welcome to Nexora"}
          </p>

          <select
            className={styles.accSelect}
            defaultValue="account"
            onChange={handleAccountChange}
            aria-label="Account menu"
          >
            <option value="account" disabled>
              Account & Profile
            </option>

            {isUser && (
              <>
                <option value="profile">Your Account</option>
                <option value="orders">Your Orders</option>
                <option value="addresses">Your Addresses</option>
                <option value="logout">Sign Out</option>
              </>
            )}

            {isPendingSeller && (
              <>
                <option value="profile">Your Account</option>
                <option value="orders">Your Orders</option>
                <option value="addresses">Your Addresses</option>
                <option value="logout">Sign Out</option>
              </>
            )}

            {isApprovedSeller && (
              <>
                <option value="profile">Your Account</option>
                <option value="orders">Your Orders</option>
                <option value="addresses">Your Addresses</option>
                <option value="seller-dashboard">Seller Dashboard</option>
                <option value="seller-products">My Products</option>
                <option value="create-product">Create Product</option>
                <option value="seller-orders">Seller Orders</option>
                <option value="logout">Sign Out</option>
              </>
            )}

            {isAdmin && (
              <>
                <option value="admin-dashboard">Admin Dashboard</option>
                <option value="admin-sellers">Manage Sellers</option>
                <option value="admin-products">Manage Products</option>
                <option value="logout">Sign Out</option>
              </>
            )}

            {!isAuthenticated && (
              <option value="login">Sign In</option>
            )}
          </select>
        </div>

        {canUseBuyerFeatures && (
          <div
            className={styles.quickLink}
            onClick={() => navigate("/orders")}
          >
            <span>Your</span>
            <strong>Orders</strong>
          </div>
        )}

        {isApprovedSeller && (
          <div
            className={styles.quickLink}
            onClick={() => navigate("/seller/orders")}
          >
            <span>Manage</span>
            <strong>Orders</strong>
          </div>
        )}

        {isAdmin && (
          <div
            className={styles.quickLink}
            onClick={() => navigate("/admin/dashboard")}
          >
            <span>Manage</span>
            <strong>Dashboard</strong>
          </div>
        )}

        {canUseBuyerFeatures && (
          <div
            className={styles.cart}
            onClick={() => navigate("/cart")}
          >
            <div className={styles.cartIcon}>
              <FaCartShopping />
            </div>
            <span>Cart</span>
          </div>
        )}
      </nav>

      <div className={styles.navBottom}>

        <ul>
          <li onClick={() => navigate("/")}>Home</li>
          <li onClick={() => navigate("/products")}>All Products</li>

          {(!isAuthenticated || isUser || isPendingSeller) && (
            <li onClick={handleSell}>Become a Seller</li>
          )}

          {canUseBuyerFeatures && (
            <>
              <li onClick={() => navigate("/orders")}>My Orders</li>
              <li onClick={() => navigate("/addresses")}>Addresses</li>
            </>
          )}

          {isApprovedSeller && (
            <>
              <li onClick={() => navigate("/seller/products")}>
                My Products
              </li>
              <li onClick={() => navigate("/products/create")}>
                Add Product
              </li>
              <li onClick={() => navigate("/seller/orders")}>
                Seller Orders
              </li>
            </>
          )}

          {isAdmin && (
            <>
              <li onClick={() => navigate("/sellers")}>
                Manage Sellers
              </li>
              <li onClick={() => navigate("/admin/products")}>
                Manage Products
              </li>
            </>
          )}
        </ul>
      </div>
    </header>
  );
}

export default Navbar;
