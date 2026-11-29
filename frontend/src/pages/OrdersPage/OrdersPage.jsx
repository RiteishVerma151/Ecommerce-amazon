import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

import styles from "./OrdersPage.module.css";
import OrdersCard from "../../components/OrdersCard/OrdersCard.jsx";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchOrders = async () => {
      try {
        const response = await api.get("/user/get-orders");

        if (!ignore && response.data.success) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Failed to fetch orders.",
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

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading your orders...
      </div>
    );
  }

  return (
    <div className={styles.ordersPage}>
      <div className={styles.topBar}>
        <h1>Your Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className={styles.emptyOrders}>
          <h2>No orders yet</h2>

          <p>
            You haven't placed any orders yet.
          </p>
        </div>
      ) : (
        <div className={styles.ordersContainer}>
          {orders.map((order) => (
            <OrdersCard
              key={order.orderId}
              {...order}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;