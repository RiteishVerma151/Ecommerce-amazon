import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import styles from "./Cart.module.css";
import CartCard from "../../components/CartCard/CartCard.jsx";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

const Cart = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadCart = async () => {
      try {
        const response = await api.get(
          "/user/get-cart-products",
        );

        if (!ignore && response.data.success) {
          setCartItems(response.data.products || []);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(error, "Failed to load cart."),
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      ignore = true;
    };
  }, []);

  const refreshCart = async () => {
    try {
      const response = await api.get(
        "/user/get-cart-products",
      );

      if (response.data.success) {
        setCartItems(response.data.products || []);
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to refresh cart."),
      );
    }
  };

  const handleIncrease = async (item) => {
    if (item.quantity >= item.stock) {
      toast.error("No more stock available.");
      return;
    }

    if (item.quantity >= 3) {
      toast.error("Maximum quantity is 3.");
      return;
    }

    try {
      const response = await api.put(
        `/user/update-cart-product/${item._id}`,
        {
          quantity: item.quantity + 1,
        },
      );

      if (response.data.success) {
        await refreshCart();
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to update quantity.",
        ),
      );
    }
  };

  const handleDecrease = async (item) => {
    if (item.quantity <= 1) {
      return;
    }

    try {
      const response = await api.put(
        `/user/update-cart-product/${item._id}`,
        {
          quantity: item.quantity - 1,
        },
      );

      if (response.data.success) {
        await refreshCart();
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to update quantity.",
        ),
      );
    }
  };

  const handleRemove = async (item) => {
    try {
      const response = await api.delete(
        `/user/remove-from-cart/${item._id}`,
      );

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Product removed from cart.",
        );

        await refreshCart();
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to remove product.",
        ),
      );
    }
  };

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0,
  );

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading cart...
      </div>
    );
  }

  return (
    <div className={styles.cartPage}>
      <div className={styles.cartContainer}>
        <h1 className={styles.heading}>
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className={styles.emptyCart}>
            <h2>Your cart is empty</h2>

            <p>
              Add some products to your cart to see them here.
            </p>

            <button
              onClick={() => navigate("/products")}
              className={styles.shopBtn}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className={styles.cartItems}>
              {cartItems.map((item) => (
                <CartCard
                  key={item._id}
                  item={item}
                  onIncrease={handleIncrease}
                  onDecrease={handleDecrease}
                  onRemove={handleRemove}
                />
              ))}
            </div>

            <div className={styles.checkoutBox}>
              <p className={styles.subtotal}>
                Subtotal ({cartItems.length} items):
                <span>
                  ₹{subtotal.toFixed(2)}
                </span>
              </p>

              <button
                className={styles.checkoutBtn}
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;