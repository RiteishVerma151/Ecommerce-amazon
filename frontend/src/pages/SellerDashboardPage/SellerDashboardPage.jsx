import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  FiPackage,
  FiShoppingBag,
  FiDollarSign,
  FiBox,
  FiClock,
  FiTruck,
  FiCheckCircle,
  FiPlus,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./SellerDashboardPage.module.css";

const SellerDashboardPage = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get(
          "/seller/get-dashboard-data",
        );

        if (response.data.success) {
          setDashboard(response.data.data);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            "Failed to load seller dashboard.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>
          Loading dashboard...
        </div>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className={styles.page}>
        <div className={styles.empty}>
          <h2>Unable to load dashboard</h2>
          <p>
            Something went wrong while fetching your
            dashboard data.
          </p>

          <button
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            SELLER CENTER
          </p>

          <h1>Seller Dashboard</h1>

          <p className={styles.subtitle}>
            Manage your products, orders and business
            performance.
          </p>
        </div>

        <button
          className={styles.addButton}
          onClick={() => navigate("/products/create")}
        >
          <FiPlus />
          Add Product
        </button>
      </section>

      <section className={styles.statsGrid}>
        <div className={styles.card}>
          <div className={styles.icon}>
            <FiShoppingBag />
          </div>

          <div>
            <p>Total Orders</p>
            <h2>{dashboard.totalOrders}</h2>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.icon}>
            <FiPackage />
          </div>

          <div>
            <p>Total Products</p>
            <h2>{dashboard.totalProducts}</h2>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.icon}>
            <FiBox />
          </div>

          <div>
            <p>Total Stock</p>
            <h2>{dashboard.totalStock}</h2>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.icon}>
            <FiDollarSign />
          </div>

          <div>
            <p>Total Profit</p>
            <h2>
              ₹
              {Number(
                dashboard.totalProfit,
              ).toLocaleString("en-IN")}
            </h2>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Order Overview</h2>
            <p>
              Track the current status of your orders.
            </p>
          </div>

          <button
            className={styles.secondaryButton}
            onClick={() => navigate("/seller/orders")}
          >
            View Orders
          </button>
        </div>

        <div className={styles.orderGrid}>
          <div className={styles.orderCard}>
            <div className={styles.orderIcon}>
              <FiClock />
            </div>

            <div>
              <span>Pending</span>
              <strong>
                {dashboard.totalPendingOrders}
              </strong>
            </div>
          </div>

          <div className={styles.orderCard}>
            <div className={styles.orderIcon}>
              <FiTruck />
            </div>

            <div>
              <span>Dispatched</span>
              <strong>
                {dashboard.totalDispatchedOrders}
              </strong>
            </div>
          </div>

          <div className={styles.orderCard}>
            <div className={styles.orderIcon}>
              <FiCheckCircle />
            </div>

            <div>
              <span>Delivered</span>
              <strong>
                {dashboard.totalDeliveredOrders}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Quick Actions</h2>
            <p>
              Quickly access the tools you use most.
            </p>
          </div>
        </div>

        <div className={styles.actionsGrid}>
          <button
            onClick={() =>
              navigate("/seller/products")
            }
          >
            <FiPackage />
            <span>
              <strong>My Products</strong>
              <small>
                Manage your products
              </small>
            </span>
          </button>

          <button
            onClick={() =>
              navigate("/products/create")
            }
          >
            <FiPlus />
            <span>
              <strong>Create Product</strong>
              <small>
                Add a new product
              </small>
            </span>
          </button>

          <button
            onClick={() =>
              navigate("/seller/orders")
            }
          >
            <FiShoppingBag />
            <span>
              <strong>Seller Orders</strong>
              <small>
                Manage customer orders
              </small>
            </span>
          </button>
        </div>
      </section>
    </main>
  );
};

export default SellerDashboardPage;