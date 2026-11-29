import { useNavigate } from "react-router";

import styles from "./OrdersCard.module.css";

const OrdersCard = ({
  status,
  description,
  deliveryDate,
  paymentMode,
  payment_status,
  totalAmount,
  products = [],
  orderDate,
  orderId,
}) => {
  const navigate = useNavigate();

  const getStatusDescription = () => {
    if (status === "Delivered") {
      return "Your package was delivered successfully.";
    }

    if (status === "Dispatched") {
      return `Your package is on the way and is expected to arrive by ${deliveryDate}.`;
    }

    return `Your order has been confirmed. Expected delivery by ${deliveryDate}.`;
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div>
          <span>ORDER PLACED</span>
          <h4>{orderDate}</h4>
        </div>

        <div>
          <span>ORDER #</span>
          <h4>{orderId}</h4>
        </div>

        <div>
          <span>TOTAL</span>
          <h4>₹{Number(totalAmount || 0).toFixed(2)}</h4>
        </div>

        <div>
          <span>PAYMENT</span>
          <h4>{paymentMode === "cod" ? "Cash on Delivery" : "Online"}</h4>
        </div>
      </div>

      <div className={styles.body}>
        <h2>{status}</h2>

        <p>{description || getStatusDescription()}</p>

        {payment_status && (
          <p className={styles.paymentStatus}>
            Payment:{" "}
            <strong>{payment_status === "paid" ? "Paid" : "Unpaid"}</strong>
          </p>
        )}

        <div className={styles.products}>
          {products.map((product) => (
            <div className={styles.product} key={product.id}>
              <div className={styles.image}>
                <img src={product.image} alt={product.name} />
              </div>

              <div className={styles.info}>
                <h3>{product.name}</h3>

                <p>Category: {product.category}</p>

                <p>Price: {product.price}</p>

                <p>Quantity: {product.quantity}</p>

                {product.selectedSize && <p>Size: {product.selectedSize}</p>}

                <div className={styles.actions}>
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    Buy Again
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    View Item
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {status !== "Delivered" && (
          <div className={styles.delivery}>
            <strong>Expected Delivery:</strong> {deliveryDate}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersCard;
