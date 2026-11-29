import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./EditProductPage.module.css";

const categories = [
  "clothing",
  "footwear",
  "electronics",
  "kitchen",
  "Beauty",
  "Bags & Backpacks",
];

const EditProductPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    category: "",
    description: "",
    image: "",
    name: "",
    price: "",
    mfgCost: "",
    stock: "",
  });

  useEffect(() => {
    let ignore = false;

    const fetchProduct = async () => {
      try {
        const response = await api.get("/seller/get-products");

        if (!response.data.success) {
          throw new Error("Failed to fetch products.");
        }

        const product = response.data.products.find(
          (item) => item._id === productId,
        );

        if (!product) {
          toast.error("Product not found.");
          navigate("/seller/products");
          return;
        }

        if (!ignore) {
          setFormData({
            category: product.category || "",
            description: product.description || "",
            image: product.image || "",
            name: product.name || "",
            price: product.price ?? "",
            mfgCost: product.mfgCost ?? "",
            stock: product.stock ?? "",
          });
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            getErrorMessage(
              error,
              "Failed to fetch product.",
            ),
          );

          navigate("/seller/products");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      ignore = true;
    };
  }, [productId, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.category ||
      !formData.description ||
      !formData.image ||
      !formData.name ||
      formData.price === "" ||
      formData.mfgCost === "" ||
      formData.stock === ""
    ) {
      toast.error("All fields are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/seller/update-product/${productId}`,
        {
          category: formData.category,
          description: formData.description,
          image: formData.image,
          name: formData.name,
          price: Number(formData.price),
          mfgCost: Number(formData.mfgCost),
          stock: Number(formData.stock),
        },
      );

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Product updated. Waiting for admin approval.",
        );

        navigate("/seller/products");
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to update product.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading product...
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Edit Product</h1>
          <p>
            Update your product information.
          </p>
        </div>
      </div>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <section className={styles.card}>
          <h2>Product Information</h2>

          <div className={styles.field}>
            <label htmlFor="name">
              Product Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="category">
              Category
            </label>

            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">
                Select Category
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="image">
              Product Image URL
            </label>

            <input
              id="image"
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
            />
          </div>
        </section>

        <section className={styles.card}>
          <h2>Pricing</h2>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label htmlFor="price">
                Selling Price
              </label>

              <input
                id="price"
                type="number"
                name="price"
                min="0"
                value={formData.price}
                onChange={handleChange}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="mfgCost">
                Manufacturing Cost
              </label>

              <input
                id="mfgCost"
                type="number"
                name="mfgCost"
                min="0"
                value={formData.mfgCost}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <h2>Inventory</h2>

          <div className={styles.field}>
            <label htmlFor="stock">
              Stock
            </label>

            <input
              id="stock"
              type="number"
              name="stock"
              min="0"
              value={formData.stock}
              onChange={handleChange}
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className={styles.submitButton}
        >
          {saving ? "Saving..." : "Update Product"}
        </button>
      </form>
    </main>
  );
};

export default EditProductPage;