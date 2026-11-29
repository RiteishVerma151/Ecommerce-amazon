import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { useAuth } from "../../context/useAuth.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

import styles from "./SingleProductPage.module.css";

export const SingleProductPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    let ignore = false;

    const fetchProduct = async () => {
      try {
        const response = await api.get(
          `/products/${productId}`,
        );

        if (!ignore && response.data.success) {
          setProduct(response.data.product);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Failed to fetch product.",
            ),
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      ignore = true;
    };
  }, [productId]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    try {
      setAddingToCart(true);

      const response = await api.post(
        `/user/add-to-cart/${productId}`,
      );

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Product added to cart.",
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to add product to cart.",
        ),
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    try {
      const response = await api.get(
        `/user/get-buy-now-checkout/${productId}?quantity=1`,
      );

      if (response.data.success) {
        navigate("/checkout", {
          state: {
            buyNow: true,
            productId,
            quantity: 1,
          },
        });
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to start Buy Now checkout.",
        ),
      );
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.notFound}>
        Product not found.
      </div>
    );
  }

  return (
    <section className={styles.productSection}>
      <div className={styles.leftSide}>
        <div className={styles.thumbnailContainer}>
          <img
            src={product.image}
            alt={product.name}
          />
        </div>

        <div className={styles.imageContainer}>
          <img
            src={product.image}
            alt={product.name}
          />
        </div>
      </div>

      <div className={styles.rightSide}>
        <span className={styles.category}>
          {product.category}
        </span>

        <h1>{product.name}</h1>

        <h2 className={styles.price}>
          ₹{product.price}
        </h2>

        <hr />

        <div className={styles.info}>
          <p>
            <strong>Category:</strong> {product.category}
          </p>

          <p>
            <strong>Stock:</strong>{" "}
            {product.stock > 0
              ? `${product.stock} available`
              : "Out of Stock"}
          </p>
        </div>

        <hr />

        <div className={styles.description}>
          <h3>About this item</h3>

          <p>{product.description}</p>
        </div>

        <div className={styles.BtnDiv}>
          <button
            onClick={handleAddToCart}
            disabled={
              product.stock <= 0 ||
              addingToCart
            }
          >
            {product.stock <= 0
              ? "Out of Stock"
              : !isAuthenticated
                ? "Sign in to Buy"
                : addingToCart
                  ? "Adding..."
                  : "Add to Cart"}
          </button>

          <button
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
          >
            {!isAuthenticated
              ? "Sign in to Buy"
              : "Buy Now"}
          </button>
        </div>
      </div>
    </section>
  );
};