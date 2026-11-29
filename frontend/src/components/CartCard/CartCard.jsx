import { FaTrash } from "react-icons/fa";
import { FiMinus, FiPlus } from "react-icons/fi";

import styles from "./CartCard.module.css";

const CartCard = ({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}) => {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <img
          src={item.image}
          alt={item.name}
        />
      </div>

      <div className={styles.content}>
        <h3>{item.name}</h3>

        <p className={styles.stock}>
          {item.stock > 0
            ? "In Stock"
            : "Out of Stock"}
        </p>

        <div className={styles.price}>
          ₹{item.price}
        </div>

        <div className={styles.actions}>
          <button
            onClick={() => onDecrease(item)}
            disabled={item.quantity <= 1}
          >
            <FiMinus />
          </button>

          <span>{item.quantity}</span>

          <button
            onClick={() => onIncrease(item)}
            disabled={
              item.quantity >= item.stock ||
              item.quantity >= 3
            }
          >
            <FiPlus />
          </button>

          <button
            className={styles.deleteBtn}
            onClick={() => onRemove(item)}
          >
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartCard;