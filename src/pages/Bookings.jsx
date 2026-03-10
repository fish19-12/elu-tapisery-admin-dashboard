import { useEffect, useState, useMemo } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import styles from "../styles/Booking.module.css";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/booking");
      setBookings(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/booking/${id}/status`, { status });
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status } : b)),
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update status.");
    }
  };

  const deleteBooking = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?"))
      return;
    try {
      await api.delete(`/booking/${id}`);
      setBookings((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete booking.");
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) =>
      b.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [bookings, search]);

  /* ================= DASHBOARD STATS ================= */
  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === "Pending").length;
  const confirmed = bookings.filter((b) => b.status === "Confirmed").length;
  const inProgress = bookings.filter((b) => b.status === "In Progress").length;
  const completed = bookings.filter((b) => b.status === "Completed").length;

  const stats = [
    { label: "Total", value: total, color: "#0ea5e9" },
    { label: "Pending", value: pending, color: "#facc15" },
    { label: "Confirmed", value: confirmed, color: "#22c55e" },
    { label: "In Progress", value: inProgress, color: "#f97316" },
    { label: "Completed", value: completed, color: "#6366f1" },
  ];

  return (
    <AdminLayout title="Bookings">
      <div className={styles.wrapper}>
        {/* ================= DASHBOARD STATS ================= */}
        <div className={styles.stats}>
          {stats.map((s, idx) => (
            <div
              key={idx}
              className={styles.statCard}
              style={{ borderTop: `4px solid ${s.color}` }}
            >
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          ))}
        </div>

        {/* ================= SEARCH ================= */}
        <input
          type="text"
          placeholder="Search by customer name..."
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* ================= BOOKINGS ================= */}
        {loading ? (
          <p className={styles.stateText}>Loading bookings...</p>
        ) : error ? (
          <p className={styles.stateText}>{error}</p>
        ) : filteredBookings.length === 0 ? (
          <p className={styles.stateText}>No bookings found</p>
        ) : (
          <div className={styles.grid}>
            {filteredBookings.map((b) => (
              <div key={b._id} className={styles.card}>
                {/* HEADER */}
                <div className={styles.cardHeader}>
                  <h3>{b.name}</h3>
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b._id, e.target.value)}
                    className={styles.statusSelect}
                  >
                    <option>Pending</option>
                    <option>Confirmed</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                {/* INFO */}
                <div className={styles.infoBlock}>
                  <p>
                    <strong>Email:</strong> {b.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {b.phone}
                  </p>
                  <p>
                    <strong>Service:</strong> {b.service}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(b.workshopDate).toLocaleDateString()}
                  </p>
                </div>

                {/* IMAGES */}
                {b.inspirationPhotos?.length > 0 && (
                  <div className={styles.imageGrid}>
                    {b.inspirationPhotos.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Inspiration"
                        onClick={() => setPreviewImage(img)}
                        className={styles.image}
                      />
                    ))}
                  </div>
                )}

                {b.carPhotos?.length > 0 && (
                  <div className={styles.imageGrid}>
                    {b.carPhotos.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Car Interior"
                        onClick={() => setPreviewImage(img)}
                        className={styles.image}
                      />
                    ))}
                  </div>
                )}

                <button
                  onClick={() => deleteBooking(b._id)}
                  className={styles.deleteBtn}
                >
                  Delete Booking
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================= IMAGE PREVIEW MODAL ================= */}
        {previewImage && (
          <div
            className={styles.previewOverlay}
            onClick={() => setPreviewImage(null)}
          >
            <img
              src={previewImage}
              alt="Preview"
              className={styles.previewImage}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
