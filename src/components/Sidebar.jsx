import { NavLink } from "react-router-dom";
import styles from "../styles/layout.module.css";
import {
  FiHome,
  FiBook,
  FiUsers,
  FiImage,
  FiLogOut,
  FiX,
} from "react-icons/fi";

import logo from "../assets/images/logo.jpg";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    window.location.href = "/admin/login";
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className={styles.overlay} onClick={toggleSidebar} />}

      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        {/* Mobile Close Button */}
        <button className={styles.closeBtn} onClick={toggleSidebar}>
          <FiX size={22} />
        </button>

        {/* Logo Section */}
        <div className={styles.sidebarLogoBox}>
          <img src={logo} alt="Elu Tapisery" className={styles.sidebarLogo} />
          <h2 className={styles.sidebarBrand}>Elu Tapisery</h2>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            <FiHome /> Dashboard
          </NavLink>

          <NavLink
            to="/admin/bookings"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            <FiBook /> Bookings
          </NavLink>

          <NavLink
            to="/admin/testimonials"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            <FiUsers /> Testimonials
          </NavLink>

          <NavLink
            to="/admin/gallery"
            className={({ isActive }) => (isActive ? styles.active : "")}
          >
            <FiImage /> Gallery
          </NavLink>
        </nav>

        {/* Logout */}
        <button className={styles.logout} onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </aside>
    </>
  );
}
