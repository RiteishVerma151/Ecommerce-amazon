import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import api from "../../lib/axios.js";
import { getErrorMessage } from "../../lib/errorHandler.js";
import styles from "./AllSellersPage.module.css";

export const AllSellersPage = () => {
  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);

  useEffect(() => {
    const fetchSellers = async () => {
      try {
        setLoading(true);

        const response = await api.get("/admin/get-all-sellers");

        if (response.data.success) {
          setSellers(response.data.sellers);
        }
      } catch (error) {
        toast.error(
          getErrorMessage(error, "Failed to fetch sellers."),
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSellers();
  }, []);

  const handleApproveSeller = async (sellerId) => {
    try {
      setApprovingId(sellerId);

      const response = await api.post("/admin/approve-seller", {
        sellerId,
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Seller approved successfully.",
        );

        setSellers((prevSellers) =>
          prevSellers.map((seller) =>
            seller._id === sellerId
              ? {
                  ...seller,
                  isApprovedByAdmin: true,
                }
              : seller,
          ),
        );
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Failed to approve seller."),
      );
    } finally {
      setApprovingId(null);
    }
  };

  const filteredSellers = sellers.filter((seller) => {
    const searchValue = search.toLowerCase();

    return (
      seller.name.toLowerCase().includes(searchValue) ||
      seller.email.toLowerCase().includes(searchValue) ||
      seller.mobile.includes(search)
    );
  });

  const totalSellers = sellers.length;

  const approvedSellers = sellers.filter(
    (seller) => seller.isApprovedByAdmin,
  ).length;

  const pendingSellers = sellers.filter(
    (seller) => !seller.isApprovedByAdmin,
  ).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>All Sellers</h1>
          <p>Manage every seller registered on the platform.</p>
        </div>

        <input
          type="text"
          placeholder="Search seller..."
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.stats}>
        <div className={styles.card}>
          <h2>{totalSellers}</h2>
          <span>Total Sellers</span>
        </div>

        <div className={styles.card}>
          <h2>{approvedSellers}</h2>
          <span>Approved</span>
        </div>

        <div className={styles.card}>
          <h2>{pendingSellers}</h2>
          <span>Pending Approval</span>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table>
          <thead>
            <tr>
              <th>Seller</th>
              <th>Mobile</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className={styles.message}>
                  Loading sellers...
                </td>
              </tr>
            ) : filteredSellers.length === 0 ? (
              <tr>
                <td colSpan="4" className={styles.message}>
                  No sellers found.
                </td>
              </tr>
            ) : (
              filteredSellers.map((seller) => (
                <tr key={seller._id}>
                  <td>
                    <div className={styles.user}>
                      <div className={styles.avatar}>
                        {seller.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h4>{seller.name}</h4>
                        <p>{seller.email}</p>
                      </div>
                    </div>
                  </td>

                  <td>{seller.mobile}</td>

                  <td>
                    <span
                      className={`${styles.badge} ${
                        seller.isApprovedByAdmin
                          ? styles.active
                          : styles.pending
                      }`}
                    >
                      {seller.isApprovedByAdmin
                        ? "Approved"
                        : "Pending"}
                    </span>
                  </td>

                  <td>
                    {seller.isApprovedByAdmin ? (
                      <span className={styles.approvedText}>
                        ✓ Approved
                      </span>
                    ) : (
                      <button
                        className={styles.approve}
                        onClick={() =>
                          handleApproveSeller(seller._id)
                        }
                        disabled={approvingId === seller._id}
                      >
                        {approvingId === seller._id
                          ? "Approving..."
                          : "Approve"}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};