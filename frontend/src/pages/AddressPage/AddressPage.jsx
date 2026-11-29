import { useEffect, useState } from "react";
import {
  FaMapMarkerAlt,
  FaPlus,
  FaHome,
  FaBuilding,
  FaCheck,
} from "react-icons/fa";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./AddressPage.module.css";

const AddressPage = () => {
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    pincode: "",
    locality: "",
    building: "",
    landmark: "",
    city: "",
    state: "",
    addressType: "Home",
    isDefault: false,
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/user/get-addresses");

        if (response.data.success) {
          setAddresses(response.data.addresses);
        }
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to load your addresses.",
        );

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDelete = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response = await api.delete(`/user/delete-address/${addressId}`);

      if (response.data.success) {
        setAddresses((prev) =>
          prev.filter((address) => address._id !== addressId),
        );

        toast.success(
          response.data.message || "Address deleted successfully.",
        );
      }
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to delete address.",
      );

      setError(message);
      toast.error(message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await api.post("/user/create-address", formData);

      if (response.data.success) {
        setAddresses((prev) => {
          if (response.data.address.isDefault) {
            return [
              response.data.address,
              ...prev.map((address) => ({
                ...address,
                isDefault: false,
              })),
            ];
          }

          return [response.data.address, ...prev];
        });

        setFormData({
          name: "",
          mobile: "",
          pincode: "",
          locality: "",
          building: "",
          landmark: "",
          city: "",
          state: "",
          addressType: "Home",
          isDefault: false,
        });

        setShowForm(false);

        toast.success(
          response.data.message || "Address saved successfully.",
        );
      }
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to save address.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.topSection}>
        <div>
          <h1>Your Addresses</h1>
          <p>Manage your delivery addresses</p>
        </div>

        <button
          className={styles.addButton}
          onClick={() => setShowForm((prev) => !prev)}
        >
          <FaPlus />
          Add Address
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {showForm && (
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2>Add New Address</h2>

            <button onClick={() => setShowForm(false)}>×</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Mobile Number</label>
                <input
                  type="text"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  maxLength="10"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  maxLength="6"
                  required
                />
              </div>

              <div className={styles.field}>
                <label>Locality</label>
                <input
                  type="text"
                  name="locality"
                  value={formData.locality}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.fullField}`}>
                <label>Building / Flat / House No.</label>
                <input
                  type="text"
                  name="building"
                  value={formData.building}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={`${styles.field} ${styles.fullField}`}>
                <label>Landmark</label>
                <input
                  type="text"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.field}>
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.addressType}>
              <label>Address Type</label>

              <div className={styles.typeOptions}>
                <label>
                  <input
                    type="radio"
                    name="addressType"
                    value="Home"
                    checked={formData.addressType === "Home"}
                    onChange={handleChange}
                  />
                  <FaHome />
                  Home
                </label>

                <label>
                  <input
                    type="radio"
                    name="addressType"
                    value="Work"
                    checked={formData.addressType === "Work"}
                    onChange={handleChange}
                  />
                  <FaBuilding />
                  Work
                </label>
              </div>
            </div>

            <label className={styles.defaultAddress}>
              <input
                type="checkbox"
                name="isDefault"
                checked={formData.isDefault}
                onChange={handleChange}
              />
              Make this my default address
            </label>

            <button
              type="submit"
              className={styles.saveButton}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Address"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className={styles.loading}>Loading addresses...</div>
      ) : addresses.length === 0 ? (
        <div className={styles.empty}>
          <FaMapMarkerAlt />
          <h2>No addresses saved</h2>
          <p>Add an address to make checkout faster.</p>

          <button onClick={() => setShowForm(true)}>
            Add Your First Address
          </button>
        </div>
      ) : (
        <div className={styles.addressGrid}>
          {addresses.map((address) => (
            <div className={styles.addressCard} key={address._id}>
              <div className={styles.addressHeader}>
                <div className={styles.type}>
                  {address.addressType === "Work" ? (
                    <FaBuilding />
                  ) : (
                    <FaHome />
                  )}
                  <span>{address.addressType}</span>
                </div>

                {address.isDefault && (
                  <span className={styles.defaultBadge}>
                    <FaCheck />
                    Default
                  </span>
                )}
              </div>

              <h3>{address.name}</h3>

              <p className={styles.addressLine}>
                {address.building}, {address.locality}
              </p>

              <p className={styles.addressLine}>{address.landmark}</p>

              <p className={styles.addressLine}>
                {address.city}, {address.state} - {address.pincode}
              </p>

              <p className={styles.mobile}>
                <strong>Mobile:</strong> {address.mobile}
              </p>

              <div className={styles.cardActions}>
                <button
                  className={styles.deleteButton}
                  onClick={() => handleDelete(address._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        className={styles.backButton}
        onClick={() => navigate("/profile")}
      >
        Back to Your Account
      </button>
    </div>
  );
};

export default AddressPage;