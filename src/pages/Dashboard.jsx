import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import styles from "../styles/eliteDashboard.module.css";

import {
  FiCalendar,
  FiImage,
  FiMessageSquare,
  FiBookOpen,
} from "react-icons/fi";

export default function Dashboard() {
  const [stats, setStats] = useState({
    bookings: 0,
    testimonials: 0,
    gallery: 0,
  });

  const [loading, setLoading] = useState(true);

  /* ================= FETCH DATA ================= */

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const [bookingsRes, testimonialsRes, galleryRes] = await Promise.all([
        api.get("/booking"),
        api.get("/testimonial"),
        api.get("/gallery"),
      ]);

      setStats({
        bookings: bookingsRes.data?.length || 0,
        testimonials: testimonialsRes.data?.length || 0,
        gallery: galleryRes.data?.length || 0,
      });
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Bookings",
      value: stats.bookings,
      icon: <FiCalendar />,
      link: "/admin/bookings",
    },
    {
      title: "Testimonials",
      value: stats.testimonials,
      icon: <FiMessageSquare />,
      link: "/admin/testimonials",
    },
    {
      title: "Gallery Photos",
      value: stats.gallery,
      icon: <FiImage />,
      link: "/admin/gallery",
    },
  ];

  return (
    <AdminLayout title="Dashboard - Elu Tapisery">
      <div className={styles.content}>
        {/* HERO */}
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <h1>Welcome back 👋</h1>

            <p>
              Manage bookings, testimonials, and gallery content for{" "}
              <strong>Elu Tapisery</strong> from one powerful admin dashboard.
            </p>

            <div className={styles.heroActions}>
              <Link to="/admin/bookings" className={styles.secondaryBtn}>
                View Bookings
              </Link>
            </div>
          </div>

          <div className={styles.heroBadge}>Admin Panel</div>
        </div>

        {/* STATS */}
        <div className={styles.grid}>
          {cards.map((card, i) => (
            <Link key={i} to={card.link} className={styles.card}>
              <div className={styles.icon}>{card.icon}</div>

              <span className={styles.cardLabel}>{card.title}</span>

              <span className={styles.statValue}>
                {loading ? "..." : card.value}
              </span>

              <span className={styles.cardAction}>Open →</span>
            </Link>
          ))}
        </div>

        {/* QUICK ACTIONS */}
        <div className={styles.quickActions}>
          <h2>Quick Actions</h2>

          <div className={styles.actionsGrid}>
            <Link to="/admin/bookings" className={styles.actionCard}>
              Manage Bookings
            </Link>

            <Link to="/admin/gallery" className={styles.actionCard}>
              Upload Gallery Photo
            </Link>

            <Link to="/admin/testimonials" className={styles.actionCard}>
              Add Testimonial
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
