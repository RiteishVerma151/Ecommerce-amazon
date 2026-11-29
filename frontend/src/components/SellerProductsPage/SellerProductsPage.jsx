import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  FiPlus,
  FiPackage,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import styles from "./SellerProductsPage.module.css";

const SellerProductsPage = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deletingId, setDeletingId] = useState(null);

  const [stockProduct, setStockProduct] = useState(null);
  const [stockValue, setStockValue] = useState("");
  const [updatingStock, setUpdatingStock] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      try {
        const response = await api.get("/seller/get-products");

        if (!ignore && response.data.success) {
          setProducts(response.data.products || []);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            error.response?.data?.message ||
              "Failed to fetch products."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      ignore = true;
    };
  }, []);

  const handleDelete = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(productId);

      const response = await api.delete(
        `/seller/delete-product/${productId}`
      );

      if (response.data.success) {
        setProducts((prevProducts) =>
          prevProducts.filter(
            (product) => product._id !== productId
          )
        );

        toast.success("Product deleted successfully.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdateStock = async () => {
    if (!stockProduct) {
      return;
    }

    if (
      stockValue === "" ||
      !Number.isInteger(Number(stockValue)) ||
      Number(stockValue) < 0
    ) {
      toast.error("Enter a valid stock quantity.");
      return;
    }

    try {
      setUpdatingStock(true);

      const response = await api.put(
        `/seller/update-stock/${stockProduct._id}`,
        {
          stock: Number(stockValue),
        }
      );

      if (response.data.success) {
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product._id === stockProduct._id
              ? {
                  ...product,
                  stock: response.data.product.stock,
                }
              : product
          )
        );

        toast.success("Stock updated successfully.");

        setStockProduct(null);
        setStockValue("");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update stock."
      );
    } finally {
      setUpdatingStock(false);
    }
  };

  const closeStockModal = () => {
    if (updatingStock) {
      return;
    }

    setStockProduct(null);
    setStockValue("");
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading products...
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Products</h1>

          <p>
            Manage the products you have added.
          </p>
        </div>

        <Link
          to="/products/create"
          className={styles.addButton}
        >
          <FiPlus />
          Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <FiPackage size={42} />

          <h2>No products yet</h2>

          <p>
            You haven't added any products. Start selling
            by adding your first product.
          </p>

          <Link
            to="/products/create"
            className={styles.emptyButton}
          >
            Add Your First Product
          </Link>
        </div>
      ) : (
        <div className={styles.productsGrid}>
          {products.map((product) => (
            <div
              className={styles.card}
              key={product._id}
            >
              <div className={styles.imageWrapper}>
                <img
                  src={product.image}
                  alt={product.name}
                  className={styles.image}
                />
              </div>

              <div className={styles.content}>
                <span className={styles.category}>
                  {product.category}
                </span>

                <h2>{product.name}</h2>

                <p className={styles.description}>
                  {product.description}
                </p>

                <div className={styles.details}>
                  <div>
                    <span>Price</span>

                    <strong>
                      ₹{product.price}
                    </strong>
                  </div>

                  <div>
                    <span>Mfg. Cost</span>

                    <strong>
                      ₹{product.mfgCost}
                    </strong>
                  </div>

                  <div>
                    <span>Stock</span>

                    <strong>
                      {product.stock}
                    </strong>

                    <button
                      type="button"
                      className={styles.stockButton}
                      onClick={() => {
                        setStockProduct(product);
                        setStockValue(
                          String(product.stock)
                        );
                      }}
                    >
                      Update Stock
                    </button>
                  </div>
                </div>

                <div className={styles.footer}>
                  <span
                    className={`${styles.status} ${
                      product.approvedByAdmin
                        ? styles.approved
                        : product.status === "Rejected"
                          ? styles.rejected
                          : styles.pending
                    }`}
                  >
                    {product.approvedByAdmin
                      ? "Approved"
                      : product.status === "Rejected"
                        ? "Rejected"
                        : "Pending Approval"}
                  </span>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.editButton}
                      onClick={() =>
                        navigate(
                          `/seller/products/edit/${product._id}`
                        )
                      }
                    >
                      <FiEdit2 />
                      Edit
                    </button>

                    <button
                      type="button"
                      className={styles.deleteButton}
                      disabled={
                        deletingId === product._id
                      }
                      onClick={() =>
                        handleDelete(product._id)
                      }
                    >
                      <FiTrash2 />

                      {deletingId === product._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {stockProduct && (
        <div
          className={styles.modalOverlay}
          onMouseDown={closeStockModal}
        >
          <div
            className={styles.modal}
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <h2>Update Stock</h2>

            <p>
              Update stock for{" "}
              <strong>{stockProduct.name}</strong>
            </p>

            <label htmlFor="stock">
              Stock Quantity
            </label>

            <input
              id="stock"
              type="number"
              min="0"
              value={stockValue}
              onChange={(event) =>
                setStockValue(event.target.value)
              }
              disabled={updatingStock}
            />

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeStockModal}
                disabled={updatingStock}
              >
                Cancel
              </button>

              <button
                type="button"
                className={styles.saveButton}
                onClick={handleUpdateStock}
                disabled={updatingStock}
              >
                {updatingStock
                  ? "Updating..."
                  : "Update Stock"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default SellerProductsPage;