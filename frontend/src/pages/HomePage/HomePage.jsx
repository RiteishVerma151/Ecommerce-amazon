import {
  LuShirt,
  LuFootprints,
  LuLaptop,
  LuCookingPot,
  LuSparkles,
  LuBackpack,
} from "react-icons/lu";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import styles from "./HomePage.module.css";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

const categories = [
  {
    name: "Clothing",
    description: "Everyday styles, made better.",
    icon: LuShirt,
    className: "clothing",
  },
  {
    name: "Footwear",
    description: "Find your perfect fit.",
    icon: LuFootprints,
    className: "footwear",
  },
  {
    name: "Electronics",
    description: "Technology for modern living.",
    icon: LuLaptop,
    className: "electronics",
  },
  {
    name: "Kitchen",
    description: "Make every moment count.",
    icon: LuCookingPot,
    className: "kitchen",
  },
  {
    name: "Beauty",
    description: "A little care, a lot of confidence.",
    icon: LuSparkles,
    className: "beauty",
  },
  {
    name: "Bags & Backpacks",
    description: "Carry your world in style.",
    icon: LuBackpack,
    className: "bags",
  },
];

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
        toast.error(getErrorMessage(error, "Failed to load products."));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const featuredProducts = products.slice(0, 8);
  const latestProducts = products.slice().reverse().slice(0, 10);

  const getCategoryCount = (category) =>
    products.filter(
      (product) => product.category?.toLowerCase() === category.toLowerCase(),
    ).length;

  return (
    <main className={styles.mainCnt}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>DISCOVER THE NEXORA EXPERIENCE</span>

          <h1>
            Everything you love.
            <span> All in one place.</span>
          </h1>

          <p>
            Explore products that complement your lifestyle. Discover more, shop
            smarter, and make every choice count.
          </p>

          <div className={styles.heroActions}>
            <Link to="/products" className={styles.primaryButton}>
              Explore collection <span>↗</span>
            </Link>

            <Link to="/products" className={styles.secondaryButton}>
              Discover products
            </Link>
          </div>

          <div className={styles.heroStats}>
            <div>
              <strong>{products.length}+</strong>
              <span>Products</span>
            </div>

            <div className={styles.statDivider}></div>

            <div>
              <strong>6</strong>
              <span>Categories</span>
            </div>

            <div className={styles.statDivider}></div>

            <div>
              <strong>One</strong>
              <span>Shopping destination</span>
            </div>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroCircle}></div>
          <div className={styles.heroImage}></div>

          <div className={styles.floatingCard}>
            <span>✦</span>
            <div>
              <strong>Find your next favourite</strong>
              <p>Something for every lifestyle</p>
            </div>
          </div>

          <span className={styles.heroDecoration}>N.</span>
        </div>
      </section>

      <section className={styles.categorySection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>EXPLORE NEXORA</span>
            <h2>Shop by category</h2>
            <p>Find exactly what you're looking for.</p>
          </div>

          <Link to="/products" className={styles.textLink}>
            View all products ↗
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          {categories.map((category, index) => (
            <Link
              to="/products"
              key={category.name}
              className={`${styles.categoryCard} ${styles[category.className]}`}
            >
              <span className={styles.categoryNumber}>0{index + 1}</span>

              <category.icon className={styles.categoryIcon} />

              <div className={styles.categoryInfo}>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span className={styles.categoryCount}>
                  {getCategoryCount(category.name)} products
                </span>
              </div>

              <span className={styles.categoryArrow}>↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.featuredSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>HANDPICKED FOR YOU</span>
            <h2>Featured collection</h2>
            <p>Some of our picks worth checking out.</p>
          </div>

          <Link to="/products" className={styles.textLink}>
            Explore all ↗
          </Link>
        </div>

        {loading ? (
          <div className={styles.stateMessage}>Discovering products...</div>
        ) : featuredProducts.length > 0 ? (
          <div className={styles.productGrid}>
            {featuredProducts.map((product) => (
              <Link
                to={`/products/${product._id}`}
                key={product._id}
                className={styles.productCard}
              >
                <div className={styles.productImage}>
                  <img src={product.image} alt={product.name} />
                  <span className={styles.productBadge}>NEXORA PICK</span>
                  <span className={styles.productArrow}>↗</span>
                </div>

                <div className={styles.productDetails}>
                  <span className={styles.productCategory}>
                    {product.category}
                  </span>
                  <h3>{product.name}</h3>
                  <strong>₹{product.price}</strong>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.stateMessage}>
            <h3>Something exciting is coming.</h3>
            <p>Our collection will appear here once products are available.</p>
          </div>
        )}
      </section>

      {!loading && latestProducts.length > 0 && (
        <section className={styles.latestSection}>
          <div className={styles.latestBanner}>
            <div>
              <span className={styles.eyebrow}>JUST FOR YOU</span>
              <h2>More to discover.</h2>
              <p>Take a look at more products from the Nexora collection.</p>
            </div>

            <Link to="/products" className={styles.latestButton}>
              Browse collection ↗
            </Link>
          </div>

          <div className={styles.latestGrid}>
            {latestProducts.map((product) => (
              <Link
                to={`/products/${product._id}`}
                key={product._id}
                className={styles.latestProduct}
              >
                <div className={styles.latestImage}>
                  <img src={product.image} alt={product.name} />
                </div>

                <div>
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <strong>₹{product.price}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.bottomBanner}>
        <span className={styles.eyebrow}>WELCOME TO NEXORA</span>
        <h2>Your lifestyle. Your choices. Your Nexora.</h2>
        <p>
          A thoughtfully curated shopping experience, built around what matters
          to you.
        </p>
        <Link to="/products" className={styles.primaryButton}>
          Start exploring <span>↗</span>
        </Link>
      </section>
    </main>
  );
};
