import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./CheckoutPage.module.css";

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const buyNow = location.state?.buyNow === true;
  const buyNowProductId = location.state?.productId;
  const buyNowQuantity = location.state?.quantity || 1;

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [cartItems, setCartItems] = useState([]);

  const [pricing, setPricing] = useState({
    itemsTotal: 0,
    deliveryCharge: 0,
    serviceCharge: 0,
    totalPrice: 0,
  });

  const [paymentMode, setPaymentMode] = useState("cod");

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadCheckoutData = async () => {
      try {
        const addressResponse = await api.get(
          "/user/get-addresses",
        );

        if (ignore) {
          return;
        }

        if (addressResponse.data.success) {
          const fetchedAddresses =
            addressResponse.data.addresses || [];

          setAddresses(fetchedAddresses);

          if (fetchedAddresses.length > 0) {
            setSelectedAddressId(
              fetchedAddresses[0]._id,
            );
          }
        }

        const checkoutResponse = buyNow
          ? await api.get(
              `/user/get-buy-now-checkout/${buyNowProductId}?quantity=${buyNowQuantity}`,
            )
          : await api.get("/user/get-checkout");

        if (ignore) {
          return;
        }

        if (checkoutResponse.data.success) {
          if (buyNow) {
            setCartItems([
              checkoutResponse.data.product,
            ]);
          } else {
            setCartItems(
              checkoutResponse.data.products || [],
            );
          }

          setPricing(
            checkoutResponse.data.pricing || {
              itemsTotal: 0,
              deliveryCharge: 0,
              serviceCharge: 0,
              totalPrice: 0,
            },
          );
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Failed to load checkout.",
            ),
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCheckoutData();

    return () => {
      ignore = true;
    };
  }, [
    buyNow,
    buyNowProductId,
    buyNowQuantity,
  ]);

  const selectedAddress = addresses.find(
    (address) =>
      address._id === selectedAddressId,
  );

  const handlePlaceOrder = async (e) => {
    e?.preventDefault();

    if (!selectedAddressId) {
      toast.error(
        "Please select a delivery address.",
      );

      return;
    }

    if (cartItems.length === 0) {
      toast.error(
        buyNow
          ? "Buy Now product is unavailable."
          : "Your cart is empty.",
      );

      return;
    }

    if (!paymentMode) {
      toast.error(
        "Please select a payment method.",
      );

      return;
    }

    try {
      setPlacingOrder(true);

      const response = buyNow
        ? await api.post(
            "/user/place-buy-now-order",
            {
              productId: buyNowProductId,
              quantity: buyNowQuantity,
              addressId: selectedAddressId,
              paymentMode,
            },
          )
        : await api.post(
            "/user/place-order",
            {
              addressId: selectedAddressId,
              paymentMode,
            },
          );

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Order placed successfully.",
        );

        navigate("/orders");
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to place order.",
        ),
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading checkout...
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className={styles.emptyCheckout}>
        <h2>
          {buyNow
            ? "Product unavailable"
            : "Your cart is empty"}
        </h2>

        <p>
          {buyNow
            ? "This product is no longer available for checkout."
            : "Add some products before proceeding to checkout."}
        </p>

        <button
          onClick={() => navigate("/products")}
          className={styles.continueBtn}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className={styles.checkoutCnt}>
      <div className={styles.left}>
        <div className={styles.addressCnt}>
          <div className={styles.addressHeader}>
            <h2>1. Delivery Address</h2>

            <button
              type="button"
              onClick={() =>
                navigate("/addresses")
              }
              className={styles.changeBtn}
            >
              Manage Addresses
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className={styles.noAddress}>
              <p>
                You don't have any delivery
                address.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/addresses")
                }
              >
                Add Address
              </button>
            </div>
          ) : (
            <div className={styles.addressList}>
              {addresses.map((address) => (
                <label
                  key={address._id}
                  className={`${styles.addressOption} ${
                    selectedAddressId ===
                    address._id
                      ? styles.selectedAddress
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    value={address._id}
                    checked={
                      selectedAddressId ===
                      address._id
                    }
                    onChange={(e) =>
                      setSelectedAddressId(
                        e.target.value,
                      )
                    }
                  />

                  <div>
                    <strong>
                      {address.name}
                    </strong>

                    <p>
                      {address.building},{" "}
                      {address.locality}
                    </p>

                    <p>
                      {address.city},{" "}
                      {address.state} -{" "}
                      {address.pincode}
                    </p>

                    <p>
                      Mobile: {address.mobile}
                    </p>

                    {address.addressType && (
                      <span>
                        {address.addressType}
                      </span>
                    )}
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className={styles.PaymentOptionCnt}>
          <h2>2. Payment Method</h2>

          <form
            className={styles.paymentMethodForm}
            onSubmit={handlePlaceOrder}
          >
            <div
              className={
                styles.anotherMethodCnt
              }
            >
              <h2>Select Payment Method</h2>

              <hr />

              <div
                className={
                  styles.paymentMethod
                }
              >
                <label>
                  <input
                    type="radio"
                    value="online"
                    name="paymentMethod"
                    checked={
                      paymentMode === "online"
                    }
                    onChange={(e) =>
                      setPaymentMode(
                        e.target.value,
                      )
                    }
                  />

                  Pay Online
                </label>

                <label>
                  <input
                    type="radio"
                    value="cod"
                    name="paymentMethod"
                    checked={
                      paymentMode === "cod"
                    }
                    onChange={(e) =>
                      setPaymentMode(
                        e.target.value,
                      )
                    }
                  />

                  Cash on Delivery (COD)
                </label>
              </div>
            </div>

            <button
              type="submit"
              className={styles.FormSubmitBtn}
              disabled={placingOrder}
            >
              {placingOrder
                ? "Placing Order..."
                : "Place Order"}
            </button>
          </form>
        </div>
      </div>

      <div className={styles.right}>
        <button
          type="button"
          className={styles.submitBtn}
          onClick={handlePlaceOrder}
          disabled={
            placingOrder ||
            !selectedAddressId
          }
        >
          {placingOrder
            ? "Placing Order..."
            : "Place Your Order"}
        </button>

        <hr />

        <div className={styles.orderSummary}>
          <h2>Order Summary</h2>

          <div>
            <p>
              Items ({cartItems.length}):
            </p>

            <span>
              ₹{pricing.itemsTotal.toFixed(2)}
            </span>
          </div>

          <div>
            <p>Delivery:</p>

            <span>
              ₹{pricing.deliveryCharge.toFixed(2)}
            </span>
          </div>

          <div>
            <p>Marketplace Fee:</p>

            <span>
              ₹{(
                pricing.serviceCharge ??
                pricing.marketplaceFee ??
                0
              ).toFixed(2)}
            </span>
          </div>

          <hr />

          <div>
            <h2>Order Total:</h2>

            <h2>
              ₹{pricing.totalPrice.toFixed(2)}
            </h2>
          </div>
        </div>

        {selectedAddress && (
          <div
            className={
              styles.selectedAddressSummary
            }
          >
            <h3>Delivering to</h3>

            <strong>
              {selectedAddress.name}
            </strong>

            <p>
              {selectedAddress.building},{" "}
              {selectedAddress.locality},{" "}
              {selectedAddress.city},{" "}
              {selectedAddress.state} -{" "}
              {selectedAddress.pincode}
            </p>

            <p>
              Mobile: {selectedAddress.mobile}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};