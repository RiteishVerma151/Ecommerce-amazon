import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  FiUsers,
  FiUserPlus,
  FiPackage,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiShield,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./AdminDashboardPage.module.css";

const AdminDashboardPage = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get(
          "/admin/get-dashboard-data",
        );

        if (response.data.success) {
          setDashboard(response.data.data);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to load dashboard data.",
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
            Something went wrong while fetching the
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
            ADMIN CENTER
          </p>

          <h1>Admin Dashboard</h1>

          <p className={styles.subtitle}>
            Manage users, sellers and products from one
            place.
          </p>
        </div>
      </section>

      <section className={styles.statsGrid}>
        <div className={styles.card}>
          <div className={styles.icon}>
            <FiUsers />
          </div>

          <div>
            <p>Total Users</p>
            <h2>{dashboard.totalUsers}</h2>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.icon}>
            <FiUserPlus />
          </div>

          <div>
            <p>Total Sellers</p>
            <h2>{dashboard.totalSellers}</h2>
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
            <FiShield />
          </div>

          <div>
            <p>Approved Sellers</p>
            <h2>{dashboard.approvedSellers}</h2>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Seller Overview</h2>

            <p>
              Monitor seller approval activity.
            </p>
          </div>

          <button
            className={styles.secondaryButton}
            onClick={() => navigate("/sellers")}
          >
            Manage Sellers
          </button>
        </div>

        <div className={styles.overviewGrid}>
          <div className={styles.statusCard}>
            <div className={styles.statusIcon}>
              <FiCheckCircle />
            </div>

            <div>
              <span>Approved Sellers</span>

              <strong>
                {dashboard.approvedSellers}
              </strong>
            </div>
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusIcon}>
              <FiClock />
            </div>

            <div>
              <span>Pending Sellers</span>

              <strong>
                {dashboard.pendingSellers}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Product Overview</h2>

            <p>
              Monitor product approval status.
            </p>
          </div>

          <button
            className={styles.secondaryButton}
            onClick={() =>
              navigate("/admin/products")
            }
          >
            Manage Products
          </button>
        </div>

        <div className={styles.overviewGrid}>
          <div className={styles.statusCard}>
            <div className={styles.statusIcon}>
              <FiCheckCircle />
            </div>

            <div>
              <span>Approved Products</span>

              <strong>
                {dashboard.approvedProducts}
              </strong>
            </div>
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusIcon}>
              <FiClock />
            </div>

            <div>
              <span>Pending Products</span>

              <strong>
                {dashboard.pendingProducts}
              </strong>
            </div>
          </div>

          <div className={styles.statusCard}>
            <div className={styles.statusIcon}>
              <FiXCircle />
            </div>

            <div>
              <span>Rejected Products</span>

              <strong>
                {dashboard.rejectedProducts}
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
              Quickly access admin management tools.
            </p>
          </div>
        </div>

        <div className={styles.actionsGrid}>
          <button
            onClick={() => navigate("/sellers")}
          >
            <FiUsers />

            <span>
              <strong>Manage Sellers</strong>

              <small>
                Approve and manage sellers
              </small>
            </span>
          </button>

          <button
            onClick={() =>
              navigate("/admin/products")
            }
          >
            <FiPackage />

            <span>
              <strong>Manage Products</strong>

              <small>
                Review product approvals
              </small>
            </span>
          </button>
        </div>
      </section>
    </main>
  );
};

export default AdminDashboardPage;