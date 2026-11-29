import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { useAuth } from "../../context/useAuth.js";

import styles from "./ProductPageCard.module.css";

export const ProductPageCard = ({ product }) => {
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const [addingToCart, setAddingToCart] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    try {
      setAddingToCart(true);

      const response = await api.post(
        `/user/add-to-cart/${product._id}`
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Product added to cart."
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className={styles.productLink}
    >
      <div className={styles.ProductCnt}>
        <div className={styles.imgCnt}>
          <img
            src={product.image}
            alt={product.name}
          />
        </div>

        <div className={styles.ProductDetailsCnt}>
          <span className={styles.category}>
            {product.category}
          </span>

          <h2>{product.name}</h2>

          <div className={styles.priceCnt}>
            <div className={styles.price}>
              <span>₹</span>
              <p>{product.price}</p>
            </div>
          </div>

          <p className={styles.description}>
            {product.description}
          </p>

          <p className={styles.stock}>
            {product.stock > 0
              ? `In Stock: ${product.stock}`
              : "Out of Stock"}
          </p>

          <button
            type="button"
            className={styles.addtoCart}
            disabled={product.stock <= 0 || addingToCart}
            onClick={handleAddToCart}
          >
            {product.stock <= 0
              ? "Out of Stock"
              : !isAuthenticated
                ? "Sign in to Buy"
                : addingToCart
                  ? "Adding..."
                  : "Add to Cart"}
          </button>
        </div>
      </div>
    </Link>
  );
};