import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./SellerOrdersPage.module.css";

const SellerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchOrders = async () => {
      try {
        const response = await api.get("/seller/get-orders");

        if (!ignore && response.data.success) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Failed to load orders.",
            ),
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      ignore = true;
    };
  }, []);

  const changePaymentStatus = async (
    orderId,
    newStatus,
  ) => {
    try {
      const response = await api.put(
        "/seller/change-payment-status",
        {
          orderId,
          newStatus,
        },
      );

      if (response.data.success) {
        setOrders(response.data.orders || []);

        toast.success(
          response.data.message ||
            "Payment status updated.",
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to update payment status.",
        ),
      );
    }
  };

  const changeDeliveryStatus = async (
    orderId,
    newStatus,
  ) => {
    try {
      const response = await api.put(
        "/seller/change-delivery-status",
        {
          orderId,
          newStatus,
        },
      );

      if (response.data.success) {
        setOrders(response.data.orders || []);

        toast.success(
          response.data.message ||
            "Delivery status updated.",
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to update delivery status.",
        ),
      );
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading orders...
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Seller Orders</h1>
          <p>Manage your customer orders.</p>
        </div>

        <div className={styles.orderCount}>
          <strong>{orders.length}</strong>
          <span>Total Orders</span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <h2>No orders yet</h2>

          <p>
            Orders for your products will appear here.
          </p>
        </div>
      ) : (
        <div className={styles.orders}>
          {orders.map((order) => (
            <div
              className={styles.card}
              key={order._id}
            >
              <div className={styles.cardHeader}>
                <div>
                  <span>ORDER ID</span>

                  <strong>
                    {order.orderId}
                  </strong>
                </div>

                <div>
                  <span>ORDER DATE</span>

                  <strong>
                    {order.createdAt
                      ? new Date(
                          order.createdAt,
                        ).toLocaleDateString("en-GB")
                      : "-"}
                  </strong>
                </div>
              </div>

              <div className={styles.productSection}>
                <img
                  src={order.product?.image}
                  alt={order.product?.name}
                />

                <div className={styles.productInfo}>
                  <h2>
                    {order.product?.name}
                  </h2>

                  <p>
                    Category:{" "}
                    {order.product?.category || "-"}
                  </p>

                  <p>
                    Quantity: {order.quantity}
                  </p>

                  <p>
                    Price: ₹{order.price}
                  </p>
                </div>
              </div>

              <div className={styles.customer}>
                <h3>Customer Details</h3>

                <p>
                  <strong>Name:</strong>{" "}
                  {order.user?.name}
                </p>

                <p>
                  <strong>Mobile:</strong>{" "}
                  {order.address?.mobile}
                </p>

                <p>
                  <strong>Address:</strong>{" "}
                  {order.address?.building},{" "}
                  {order.address?.locality},{" "}
                  {order.address?.city},{" "}
                  {order.address?.state} -{" "}
                  {order.address?.pincode}
                </p>
              </div>

              <div className={styles.statusSection}>
                <div className={styles.statusBox}>
                  <span>Payment Status</span>

                  <select
                    value={
                      order.payment_status ||
                      "unpaid"
                    }
                    onChange={(e) =>
                      changePaymentStatus(
                        order._id,
                        e.target.value,
                      )
                    }
                  >
                    <option value="unpaid">
                      Unpaid
                    </option>

                    <option value="paid">
                      Paid
                    </option>
                  </select>
                </div>

                <div className={styles.statusBox}>
                  <span>Delivery Status</span>

                  <select
                    value={
                      order.delivery_status ||
                      "booked"
                    }
                    onChange={(e) =>
                      changeDeliveryStatus(
                        order._id,
                        e.target.value,
                      )
                    }
                  >
                    <option value="booked">
                      Booked
                    </option>

                    <option value="dispatched">
                      Dispatched
                    </option>

                    <option value="delivered">
                      Delivered
                    </option>
                  </select>
                </div>
              </div>

              <div className={styles.profitSection}>
                <span>Your Profit</span>

                <strong>
                  ₹
                  {Number(
                    order.profit || 0,
                  ).toFixed(2)}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default SellerOrdersPage;