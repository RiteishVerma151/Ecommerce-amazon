import { useEffect, useState } from "react";
import {
  FaBox,
  FaMapMarkerAlt,
  FaCreditCard,
  FaUserShield,
  FaHeart,
  FaUserCircle,
  FaEnvelope,
  FaPhoneAlt,
  FaEdit,
} from "react-icons/fa";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";

import ProfileCard from "../../components/ProfileCard/ProfileCard";
import styles from "./ProfilePage.module.css";
import api from "../../lib/axios.js";
import { useAuth } from "../../context/useAuth.js";
import { getErrorMessage } from "../../lib/errorHandler.js";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    gender: "",
    dob: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const getProfile = async () => {
      try {
        const response = await api.get("/user/profile");

        if (response.data.success) {
          const user = response.data.profile;

          setProfile(user);

          const nameParts = user.name?.trim().split(" ") || [];

          setFormData({
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" ") || "",
            email: user.email || "",
            mobile: user.mobile || "",
            gender: user.gender || "",
            dob: user.dob || "",
          });
        }
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to load profile.",
        );

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    getProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await api.put("/user/profile", formData);

      if (response.data.success) {
        const updatedProfile = response.data.profile;

        setProfile(updatedProfile);

        setUser((prev) => ({
          ...prev,
          ...updatedProfile,
        }));

        setEditing(false);

        toast.success(
          response.data.message || "Profile updated successfully.",
        );
      }
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Unable to update profile.",
      );

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading profile...</div>;
  }

  if (!profile) {
    return <div className={styles.error}>{error || "Profile not found."}</div>;
  }

  const cards = [
    {
      icon: <FaBox />,
      title: "Your Orders",
      description: "Track, return, or view your orders",
      action: () => navigate("/orders"),
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Your Addresses",
      description: "Manage your saved addresses",
      action: () => navigate("/addresses"),
    },
    {
      icon: <FaCreditCard />,
      title: "Your Payments",
      description: "Manage cards and payment methods",
    },
    {
      icon: <FaUserShield />,
      title: "Login & Security",
      description: "Update email, password, and account settings",
      action: () => navigate("/login-security"),
    },
    {
      icon: <FaHeart />,
      title: "My Wishlist",
      description: "View and manage products saved for later",
    },
  ];

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>Your Account</h1>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.avatar}>
            {profile.name?.charAt(0)?.toUpperCase()}
          </div>

          <h2>{profile.name}</h2>
          <p>Amazon Member</p>
        </div>

        <div className={styles.details}>
          <div className={styles.item}>
            <FaUserCircle />
            <span>{profile.name}</span>
          </div>

          <div className={styles.item}>
            <FaEnvelope />
            <span>{profile.email}</span>
          </div>

          <div className={styles.item}>
            <FaPhoneAlt />
            <span>{profile.mobile}</span>
          </div>

          <div className={styles.item}>
            <FaUserCircle />
            <span>{profile.gender}</span>
          </div>

          {profile.dob && (
            <div className={styles.item}>
              <FaUserCircle />
              <span>{profile.dob}</span>
            </div>
          )}
        </div>

        <button className={styles.button} onClick={() => setEditing(true)}>
          <FaEdit />
          Edit Profile
        </button>
      </div>

      <div className={styles.cardGrid}>
        {cards.map((card, index) => (
          <ProfileCard
            key={index}
            icon={card.icon}
            title={card.title}
            description={card.description}
            onClick={card.action}
            className={
              cards.length % 2 !== 0 && index === cards.length - 1
                ? styles.fullWidthCard
                : ""
            }
          />
        ))}
      </div>

      {editing && (
        <div className={styles.modalOverlay} onClick={() => setEditing(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2>Edit Profile</h2>

            <form onSubmit={handleUpdateProfile}>
              <div className={styles.formGrid}>
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="mobile"
                  placeholder="Mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>

                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.saveButton}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;