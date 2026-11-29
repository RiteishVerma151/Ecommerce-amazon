import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./CreateProductPage.module.css";

const categories = [
  "clothing",
  "footwear",
  "electronics",
  "kitchen",
  "Beauty",
  "Bags & Backpacks",
];

export const CreateProductPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    image: "",
    price: "",
    mfgCost: "",
    stock: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await api.post("/seller/create-product", {
        name: formData.name,
        category: formData.category,
        description: formData.description,
        image: formData.image,
        price: Number(formData.price),
        mfgCost: Number(formData.mfgCost),
        stock: Number(formData.stock),
      });

      if (response.data.success) {
        toast.success(
          response.data.message ||
            "Product created successfully.",
        );

        navigate("/seller/products");
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to create product.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1>Create New Product</h1>

      <form onSubmit={handleSubmit}>
        <section className={styles.card}>
          <h2>Product Information</h2>

          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="url"
            name="image"
            placeholder="Product Image URL"
            value={formData.image}
            onChange={handleChange}
            required
          />
        </section>

        <section className={styles.card}>
          <h2>Pricing</h2>

          <div className={styles.grid2}>
            <input
              type="number"
              name="price"
              placeholder="Selling Price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              required
            />

            <input
              type="number"
              name="mfgCost"
              placeholder="Manufacturing Cost"
              value={formData.mfgCost}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
        </section>

        <section className={styles.card}>
          <h2>Inventory</h2>

          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </section>

        <section className={styles.card}>
          <h2>Description</h2>

          <textarea
            name="description"
            placeholder="Product Description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </section>

        <div className={styles.buttonContainer}>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => navigate("/seller/products")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={styles.primaryBtn}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
};