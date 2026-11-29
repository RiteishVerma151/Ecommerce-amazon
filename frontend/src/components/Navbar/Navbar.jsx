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

  const isUser =
    isAuthenticated && role === "user";

  const isSeller =
    isAuthenticated && role === "seller";

  const isAdmin =
    isAuthenticated && role === "admin";

  const isApprovedSeller =
    isSeller &&
    user?.isApprovedByAdmin === true;

  const isPendingSeller =
    isSeller &&
    user?.isApprovedByAdmin !== true;

  const canUseBuyerFeatures =
    isUser ||
    isApprovedSeller ||
    isPendingSeller;

  const handleLogout = async () => {
    try {
      await logout();

      toast.success("Logged out successfully.");

      navigate("/auth");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to logout.",
        ),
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

    navigate(
      `/products?search=${encodeURIComponent(value)}`
    );
  };

  const handleAccountChange = (e) => {
    const value = e.target.value;

    if (value === "profile") {
      navigate("/profile");
    }

    if (value === "orders") {
      navigate("/orders");
    }

    if (value === "addresses") {
      navigate("/addresses");
    }

    if (value === "seller-dashboard") {
      navigate("/seller/dashboard");
    }

    if (value === "seller-products") {
      navigate("/seller/products");
    }

    if (value === "create-product") {
      navigate("/products/create");
    }

    if (value === "seller-orders") {
      navigate("/seller/orders");
    }

    if (value === "admin-dashboard") {
      navigate("/admin/dashboard");
    }

    if (value === "admin-sellers") {
      navigate("/sellers");
    }

    if (value === "admin-products") {
      navigate("/admin/products");
    }

    if (value === "login") {
      navigate("/auth");
    }

    if (value === "logout") {
      handleLogout();
    }

    e.target.value = "account";
  };

  const handleSell = () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    if (isApprovedSeller) {
      navigate("/seller/dashboard");
      return;
    }

    navigate("/auth");
  };

  return (
    <header>
      <nav className={styles.navbar}>
        <div
          className={`${styles.logo} ${styles.hover}`}
          onClick={() => navigate("/")}
        >
          <img
            src="/images/amazon_logo.png"
            alt="amazon_logo"
          />
        </div>

        <div
          className={`${styles.location} ${styles.hover}`}
        >
          <div className={styles.locationIcon}>
            <FaLocationDot />
          </div>

          <div className={styles.locationContent}>
            <p>Deliver to</p>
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
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search products"
          />

          <button type="submit">
            <FaMagnifyingGlass />
          </button>
        </form>

        <div
          className={`${styles.acc} ${styles.hover}`}
        >
          <p>
            {isAuthenticated
              ? `Hello, ${user?.name || "User"}`
              : "Hello, sign in"}
          </p>

          <select
            className={styles.accSelect}
            defaultValue="account"
            onChange={handleAccountChange}
          >
            <option value="account" disabled>
              Account & Lists
            </option>

            {isUser && (
              <>
                <option value="profile">
                  Your Account
                </option>

                <option value="orders">
                  Your Orders
                </option>

                <option value="addresses">
                  Your Addresses
                </option>

                <option value="logout">
                  Sign Out
                </option>
              </>
            )}

            {isPendingSeller && (
              <>
                <option value="profile">
                  Your Account
                </option>

                <option value="orders">
                  Your Orders
                </option>

                <option value="addresses">
                  Your Addresses
                </option>

                <option value="logout">
                  Sign Out
                </option>
              </>
            )}

            {isApprovedSeller && (
              <>
                <option value="profile">
                  Your Account
                </option>

                <option value="orders">
                  Your Orders
                </option>

                <option value="addresses">
                  Your Addresses
                </option>

                <option value="seller-dashboard">
                  Seller Dashboard
                </option>

                <option value="seller-products">
                  My Products
                </option>

                <option value="create-product">
                  Create Product
                </option>

                <option value="seller-orders">
                  Seller Orders
                </option>

                <option value="logout">
                  Sign Out
                </option>
              </>
            )}

            {isAdmin && (
              <>
                <option value="admin-dashboard">
                  Admin Dashboard
                </option>

                <option value="admin-sellers">
                  Manage Sellers
                </option>

                <option value="admin-products">
                  Manage Products
                </option>

                <option value="logout">
                  Sign Out
                </option>
              </>
            )}

            {!isAuthenticated && (
              <option value="login">
                Sign In
              </option>
            )}
          </select>
        </div>

        {canUseBuyerFeatures && (
          <div
            className={`${styles.returns} ${styles.hover}`}
            onClick={() => navigate("/orders")}
          >
            <p>Your</p>
            <h4>Orders</h4>
          </div>
        )}

        {isApprovedSeller && (
          <div
            className={`${styles.returns} ${styles.hover}`}
            onClick={() =>
              navigate("/seller/orders")
            }
          >
            <p>Seller</p>
            <h4>Orders</h4>
          </div>
        )}

        {isAdmin && (
          <div
            className={`${styles.returns} ${styles.hover}`}
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            <p>Admin</p>
            <h4>Dashboard</h4>
          </div>
        )}

        {canUseBuyerFeatures && (
          <div
            className={`${styles.cart} ${styles.hover}`}
            onClick={() => navigate("/cart")}
          >
            <FaCartShopping />
            <p>Cart</p>
          </div>
        )}
      </nav>

      <div className={styles.navBottom}>
        <ul>
          <li
            className={styles.hover}
            onClick={() => navigate("/")}
          >
            Home
          </li>

          <li
            className={styles.hover}
            onClick={() => navigate("/products")}
          >
            Products
          </li>

          {(!isAuthenticated ||
            isUser ||
            isPendingSeller) && (
            <li
              className={styles.hover}
              onClick={handleSell}
            >
              Sell
            </li>
          )}

          {canUseBuyerFeatures && (
            <>
              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/orders")
                }
              >
                Orders
              </li>

              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/addresses")
                }
              >
                Addresses
              </li>
            </>
          )}

          {isApprovedSeller && (
            <>
              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/seller/products")
                }
              >
                My Products
              </li>

              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/products/create")
                }
              >
                Add Product
              </li>

              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/seller/orders")
                }
              >
                Seller Orders
              </li>
            </>
          )}

          {isAdmin && (
            <>
              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/sellers")
                }
              >
                Manage Sellers
              </li>

              <li
                className={styles.hover}
                onClick={() =>
                  navigate("/admin/products")
                }
              >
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