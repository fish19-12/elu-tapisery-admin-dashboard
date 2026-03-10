import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("adminToken");
  const expiry = localStorage.getItem("adminExpiry");

  if (!token || !expiry) {
    return <Navigate to="/admin/login" replace />;
  }

  if (Date.now() > parseInt(expiry, 10)) {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminExpiry");
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
