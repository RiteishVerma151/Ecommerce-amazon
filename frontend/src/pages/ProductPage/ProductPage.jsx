import { useEffect, useMemo, useState } from "react";
import { FiFilter, FiX } from "react-icons/fi";
import { useSearchParams } from "react-router";
import { toast } from "react-hot-toast";

import { ProductPageCard } from "../../components/ProductPageCard/ProductPageCard";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

import styles from "./ProductPage.module.css";

const categories = [
  "clothing",
  "footwear",
  "electronics",
  "kitchen",
  "Beauty",
  "Bags & Backpacks",
];

const sortOptions = [
  {
    value: "relevance",
    label: "Relevance",
  },
  {
    value: "price-low",
    label: "Price: Low to High",
  },
  {
    value: "price-high",
    label: "Price: High to Low",
  },
  {
    value: "name-az",
    label: "Name: A to Z",
  },
  {
    value: "name-za",
    label: "Name: Z to A",
  },
];

export const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();

  const searchQuery =
    searchParams.get("search")?.trim().toLowerCase() || "";

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");

  const [showMobileFilters, setShowMobileFilters] = useState(false);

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
            "Failed to fetch products.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      result = result.filter((product) => {
        const name = product.name?.toLowerCase() || "";
        const category =
          product.category?.toLowerCase() || "";
        const description =
          product.description?.toLowerCase() || "";

        return (
          name.includes(searchQuery) ||
          category.includes(searchQuery) ||
          description.includes(searchQuery)
        );
      });
    }

    if (selectedCategories.length > 0) {
      result = result.filter((product) =>
        selectedCategories.includes(product.category)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) =>
          Number(product.price) <= Number(maxPrice)
      );
    }

    if (inStockOnly) {
      result = result.filter(
        (product) => Number(product.stock) > 0
      );
    }

    if (sortBy === "price-low") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    if (sortBy === "name-az") {
      result.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }

    if (sortBy === "name-za") {
      result.sort((a, b) =>
        (b.name || "").localeCompare(a.name || "")
      );
    }

    return result;
  }, [
    products,
    searchQuery,
    selectedCategories,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const handleCategoryChange = (category) => {
    setSelectedCategories((previous) => {
      if (previous.includes(category)) {
        return previous.filter((item) => item !== category);
      }

      return [...previous, category];
    });
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("relevance");
  };

  const handleApplyFilters = () => {
    setShowMobileFilters(false);
  };

  if (loading) {
    return (
      <main className={styles.loading}>
        Loading products...
      </main>
    );
  }

  return (
    <main className={styles.MainCnt}>
      <div className={styles.mobileFilterBar}>
        <button
          type="button"
          className={styles.mobileFilterBtn}
          onClick={() => setShowMobileFilters(true)}
        >
          <FiFilter />
          Filters
        </button>

        <span>
          {filteredProducts.length} product
          {filteredProducts.length !== 1 ? "s" : ""}
        </span>
      </div>

      <aside
        className={`${styles.filtersCnt} ${
          showMobileFilters
            ? styles.mobileFiltersOpen
            : ""
        }`}
      >
        <div className={styles.filterHeader}>
          <div className={styles.filterTitle}>
            <h2>Filters</h2>

            <button
              type="button"
              className={styles.mobileCloseBtn}
              onClick={() =>
                setShowMobileFilters(false)
              }
            >
              <FiX />
            </button>
          </div>

          <button
            type="button"
            className={styles.clearBtn}
            onClick={clearFilters}
          >
            Clear All
          </button>
        </div>

        <section className={styles.filterSection}>
          <h3>Category</h3>

          <div className={styles.categoryList}>
            {categories.map((category) => (
              <label
                key={category}
                className={styles.checkboxLabel}
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(
                    category
                  )}
                  onChange={() =>
                    handleCategoryChange(category)
                  }
                />

                <span>{category}</span>
              </label>
            ))}
          </div>
        </section>

        <section className={styles.filterSection}>
          <h3>Price</h3>

          <div className={styles.priceOptions}>
            <label>
              <input
                type="radio"
                name="price"
                checked={maxPrice === ""}
                onChange={() => setMaxPrice("")}
              />
              <span>All prices</span>
            </label>

            <label>
              <input
                type="radio"
                name="price"
                checked={maxPrice === "500"}
                onChange={() => setMaxPrice("500")}
              />
              <span>Under ₹500</span>
            </label>

            <label>
              <input
                type="radio"
                name="price"
                checked={maxPrice === "1000"}
                onChange={() => setMaxPrice("1000")}
              />
              <span>Under ₹1,000</span>
            </label>

            <label>
              <input
                type="radio"
                name="price"
                checked={maxPrice === "2000"}
                onChange={() => setMaxPrice("2000")}
              />
              <span>Under ₹2,000</span>
            </label>

            <label>
              <input
                type="radio"
                name="price"
                checked={maxPrice === "5000"}
                onChange={() => setMaxPrice("5000")}
              />
              <span>Under ₹5,000</span>
            </label>
          </div>
        </section>

        <section className={styles.filterSection}>
          <h3>Availability</h3>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) =>
                setInStockOnly(e.target.checked)
              }
            />

            <span>In Stock</span>
          </label>
        </section>

        <section className={styles.filterSection}>
          <h3>Sort By</h3>

          <select
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value)
            }
          >
            {sortOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </section>

        <div className={styles.mobileFilterActions}>
          <button
            type="button"
            onClick={handleApplyFilters}
          >
            Apply Filters
          </button>
        </div>
      </aside>

      <section className={styles.AllProductsCnt}>
        <div className={styles.headers}>
          <div>
            <h2>
              {searchQuery
                ? `Search results for "${searchQuery}"`
                : "Results"}
            </h2>

            <p>
              {filteredProducts.length} product
              {filteredProducts.length !== 1
                ? "s"
                : ""}{" "}
              available
            </p>
          </div>

          <select
            className={styles.mobileSort}
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value)
            }
          >
            {sortOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                Sort: {option.label}
              </option>
            ))}
          </select>
        </div>

        {filteredProducts.length === 0 ? (
          <div className={styles.noProducts}>
            <h2>No products found</h2>

            <p>
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <ProductPageCard
              key={product._id}
              product={product}
            />
          ))
        )}
      </section>
    </main>
  );
};