import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import styles from "./HomePage.module.css";
import {
  BsChevronLeft,
  BsChevronRight,
} from "react-icons/bs";

import { HomeProductCard } from "../../components/HomeProductCard/HomeProductCard.jsx";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

const categories = [
  "clothing",
  "footwear",
  "electronics",
  "kitchen",
  "Beauty",
  "Bags & Backpacks",
];

const categoryTitles = {
  clothing: "Clothing for you",
  footwear: "Step into something new",
  electronics: "Latest electronics",
  kitchen: "Kitchen essentials",
  Beauty: "Beauty essentials",
  "Bags & Backpacks": "Bags & backpacks",
};

export const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");

        if (response.data.success) {
          setProducts(response.data.products || []);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(
            error,
            "Failed to load products.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const groupedProducts = categories.reduce(
    (acc, category) => {
      const categoryProducts = products.filter(
        (product) => product.category === category,
      );

      if (categoryProducts.length > 0) {
        acc[category] = categoryProducts.slice(0, 4);
      }

      return acc;
    },
    {},
  );

  const availableCategories = categories.filter(
    (category) =>
      groupedProducts[category]?.length > 0,
  );

  return (
    <main className={styles.mainCnt}>
      <div className={styles.heroImg}>
        <div className={styles.carouselCnt}>
          <button
            type="button"
            className={styles.carouselLeft}
          >
            <BsChevronLeft size={40} />
          </button>

          <button
            type="button"
            className={styles.carouselRight}
          >
            <BsChevronRight size={40} />
          </button>
        </div>
      </div>

      <div className={styles.HomeCnt}>
        <div className={styles.heroHeader}>
          <p>
            Discover products from trusted sellers
            with convenient delivery across India.
          </p>
        </div>

        {!loading &&
          availableCategories.length > 0 && (
            <div className={styles.ProductCardCnt}>
              {availableCategories.map((category) => (
                <HomeProductCard
                  key={category}
                  title={categoryTitles[category]}
                  products={groupedProducts[category]}
                />
              ))}
            </div>
          )}

        {loading && (
          <div className={styles.message}>
            <p>Loading products...</p>
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className={styles.message}>
            <h2>No products available</h2>

            <p>
              There are currently no approved products
              available for purchase.
            </p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className={styles.InspiredByCartCnt}>
            <div className={styles.sectionHeader}>
              <h2>Explore our products</h2>

              <Link
                to="/products"
                className={styles.viewAll}
              >
                View all
              </Link>
            </div>

            <div className={styles.ImageCnt}>
              {products.map((product) => (
                <Link
                  key={product._id}
                  to={`/products/${product._id}`}
                  className={styles.productLink}
                >
                  <div className={styles.productItem}>
                    <img
                      src={product.image}
                      alt={product.name}
                    />

                    <div
                      className={styles.productInfo}
                    >
                      <p>{product.name}</p>

                      <strong>
                        ₹{product.price}
                      </strong>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className={styles.InspiredByCartCnt}>
            <div className={styles.sectionHeader}>
              <h2>More products you may like</h2>

              <Link
                to="/products"
                className={styles.viewAll}
              >
                View all
              </Link>
            </div>

            <div className={styles.ImageCnt}>
              {products
                .slice()
                .reverse()
                .map((product) => (
                  <Link
                    key={product._id}
                    to={`/products/${product._id}`}
                    className={styles.productLink}
                  >
                    <div
                      className={styles.productItem}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                      />

                      <div
                        className={
                          styles.productInfo
                        }
                      >
                        <p>{product.name}</p>

                        <strong>
                          ₹{product.price}
                        </strong>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};