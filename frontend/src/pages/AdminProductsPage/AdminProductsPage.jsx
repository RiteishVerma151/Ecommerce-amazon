import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./AdminProductsPage.module.css";

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/admin/get-all-products");

        if (response.data.success) {
          setProducts(response.data.products);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(error, "Failed to fetch products."),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleApprove = async (productId) => {
    try {
      const response = await api.post("/admin/approve-product", {
        productId,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Product approved.",
        );

        setProducts((prev) =>
          prev.map((product) =>
            product._id === productId
              ? {
                  ...product,
                  approvedByAdmin: true,
                  status: "Approved",
                }
              : product,
          ),
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to approve product."),
      );
    }
  };

  const handleReject = async (productId) => {
    try {
      const response = await api.post("/admin/reject-product", {
        productId,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Product rejected.",
        );

        setProducts((prev) =>
          prev.map((product) =>
            product._id === productId
              ? {
                  ...product,
                  approvedByAdmin: false,
                  status: "Rejected",
                }
              : product,
          ),
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to reject product."),
      );
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading products...</div>;
  }

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Manage Products</h1>
          <p>Review and approve seller products.</p>
        </div>

        <span className={styles.count}>
          {products.length} Products
        </span>
      </div>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <h2>No products found</h2>
          <p>There are no seller products to review.</p>
        </div>
      ) : (
        <div className={styles.products}>
          {products.map((product) => (
            <div className={styles.card} key={product._id}>
              <div className={styles.imageWrapper}>
                <img src={product.image} alt={product.name} />
              </div>

              <div className={styles.info}>
                <span className={styles.category}>
                  {product.category}
                </span>

                <h2>{product.name}</h2>

                <p>{product.description}</p>

                <div className={styles.details}>
                  <span>
                    Price: <strong>₹{product.price}</strong>
                  </span>

                  <span>
                    Stock: <strong>{product.stock}</strong>
                  </span>
                </div>

                <span
                  className={`${styles.status} ${
                    product.status === "Approved"
                      ? styles.approved
                      : product.status === "Rejected"
                        ? styles.rejected
                        : styles.pending
                  }`}
                >
                  {product.status || "Pending"}
                </span>

                {!product.approvedByAdmin &&
                  product.status !== "Rejected" && (
                    <div className={styles.actions}>
                      <button
                        className={styles.approve}
                        onClick={() => handleApprove(product._id)}
                      >
                        Approve
                      </button>

                      <button
                        className={styles.reject}
                        onClick={() => handleReject(product._id)}
                      >
                        Reject
                      </button>
                    </div>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default AdminProductsPage;