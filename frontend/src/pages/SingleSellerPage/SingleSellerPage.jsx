import styles from "./SingleSellerPage.module.css";

const seller = {
  id: 1,
  name: "Rohit Sharma",
  email: "rohit@gmail.com",
  phone: "+91 9876543210",
  storeName: "Tech World",
  category: "Electronics",
  status: "Active",
  joined: "12 January 2025",
  gst: "29ABCDE1234F1Z5",
  address: "MG Road, Pune, Maharashtra",
  description:
    "Tech World is one of the leading electronics sellers offering laptops, smartphones, accessories and gaming products.",

  stats: {
    products: 145,
    orders: 2876,
    revenue: "₹24,56,320",
    rating: "4.8",
  },
};

const products = [
  {
    id: 1,
    image: "https://picsum.photos/80?1",
    name: "Apple iPhone 15",
    price: "₹79,999",
    stock: 25,
    status: "In Stock",
  },
  {
    id: 2,
    image: "https://picsum.photos/80?2",
    name: "Samsung S25 Ultra",
    price: "₹1,19,999",
    stock: 12,
    status: "In Stock",
  },
  {
    id: 3,
    image: "https://picsum.photos/80?3",
    name: "Dell XPS 15",
    price: "₹1,45,000",
    stock: 0,
    status: "Out of Stock",
  },
];

export const SingleSellerPage = () => {
  return (
    <div className={styles.container}>

      <div className={styles.header}>
        <div>
          <h1>Seller Details</h1>
          <p>Manage seller account and performance.</p>
        </div>

        <div className={styles.headerBtns}>
          <button className={styles.approve}>Mail</button>
          <button className={styles.suspend}>Suspend</button>
        </div>
      </div>

      <section className={styles.profileCard}>
        <img
          src="https://i.pravatar.cc/200?img=12"
          alt="seller"
          className={styles.avatar}
        />

        <div className={styles.profileInfo}>
          <h2>{seller.name}</h2>

          <span className={styles.activeBadge}>{seller.status}</span>

          <div className={styles.infoGrid}>
            <div>
              <label>Email</label>
              <p>{seller.email}</p>
            </div>

            <div>
              <label>Phone</label>
              <p>{seller.phone}</p>
            </div>

            <div>
              <label>Store Name</label>
              <p>{seller.storeName}</p>
            </div>

            <div>
              <label>Joined</label>
              <p>{seller.joined}</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.stats}>
        <div className={styles.statCard}>
          <h2>{seller.stats.products}</h2>
          <span>Total Products</span>
        </div>

        <div className={styles.statCard}>
          <h2>{seller.stats.orders}</h2>
          <span>Total Orders</span>
        </div>

        <div className={styles.statCard}>
          <h2>{seller.stats.revenue}</h2>
          <span>Total Revenue</span>
        </div>

        <div className={styles.statCard}>
          <h2>{seller.stats.rating} ⭐</h2>
          <span>Average Rating</span>
        </div>
      </section>

      <section className={styles.card}>
        <h2>Store Information</h2>

        <div className={styles.storeGrid}>
          <div>
            <label>Store Name</label>
            <p>{seller.storeName}</p>
          </div>

          <div>
            <label>Category</label>
            <p>{seller.category}</p>
          </div>

          <div>
            <label>GST Number</label>
            <p>{seller.gst}</p>
          </div>

          <div>
            <label>Business Address</label>
            <p>{seller.address}</p>
          </div>
        </div>

        <div className={styles.description}>
          <label>Description</label>

          <p>{seller.description}</p>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2>Recent Products</h2>

          <button className={styles.viewAll}>View All</button>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {products.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className={styles.product}>
                      <img src={item.image} alt="" />

                      <span>{item.name}</span>
                    </div>
                  </td>

                  <td>{item.price}</td>

                  <td>{item.stock}</td>

                  <td>
                    <span
                      className={
                        item.stock > 0 ? styles.inStock : styles.outStock
                      }
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2>Revenue Summary</h2>
        </div>

        <div className={styles.revenueGrid}>
          <div className={styles.revenueCard}>
            <h3>Today's Revenue</h3>
            <p>₹18,450</p>
          </div>

          <div className={styles.revenueCard}>
            <h3>This Week</h3>
            <p>₹1,24,350</p>
          </div>

          <div className={styles.revenueCard}>
            <h3>This Month</h3>
            <p>₹5,82,940</p>
          </div>

          <div className={styles.revenueCard}>
            <h3>Total Revenue</h3>
            <p>{seller.stats.revenue}</p>
          </div>
        </div>
      </section>

      <section className={styles.card}>
        <h2>Admin Actions</h2>

        <div className={styles.actionGrid}>

          <button className={styles.suspend}>Suspend Seller</button>

          <button className={styles.reset}>Reset Password</button>
        </div>
      </section>
    </div>
  );
};
