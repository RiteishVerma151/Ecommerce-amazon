import { Link } from "react-router";
import styles from "./HomeProductCard.module.css";

export const HomeProductCard = ({ title, products = [] }) => {
  if (!products.length) {
    return null;
  }

  return (
    <div className={styles.ProductCnt}>
      <h2>{title}</h2>

      <div className={styles.ProductsLayout}>
        {products.map((product) => (
          <Link
            to={`/products/${product._id}`}
            className={styles.product}
            key={product._id}
          >
            <img
              src={product.image}
              alt={product.name}
            />

            <p>{product.name}</p>

            <strong>₹{product.price}</strong>
          </Link>
        ))}
      </div>

      <div className={styles.link}>
        <span>
          {products.length} product{products.length > 1 ? "s" : ""} available
        </span>
      </div>
    </div>
  );
};