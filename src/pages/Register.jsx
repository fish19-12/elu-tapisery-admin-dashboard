import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import styles from "../styles/register.module.css";
import api from "../services/api";

import {
  FiTrash2,
  FiEye,
  FiCheck,
  FiX,
  FiDownload,
  FiPlus,
} from "react-icons/fi";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";

export default function Register() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const [actionLoading, setActionLoading] = useState(null);

  /* ================= FETCH STUDENTS ================= */

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const res = await api.get("/register");

      if (res.data) {
        setStudents(res.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  /* ================= FILTER ================= */

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase());

      const matchesCourse = courseFilter === "all" || s.course === courseFilter;

      return matchesSearch && matchesCourse;
    });
  }, [students, search, courseFilter]);

  /* ================= STATS ================= */

  const stats = useMemo(() => {
    return {
      total: students.length,
      approved: students.filter((s) => s.status === "approved").length,
      pending: students.filter((s) => s.status === "pending").length,
      rejected: students.filter((s) => s.status === "rejected").length,
    };
  }, [students]);

  /* ================= UPDATE STATUS ================= */

  const updateStatus = async (id, status) => {
    try {
      setActionLoading(id);

      await api.patch(`/register/${id}/status`, { status });

      setStudents((prev) =>
        prev.map((s) => (s._id === id ? { ...s, status } : s)),
      );

      toast.success("Status updated");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    } finally {
      setActionLoading(null);
    }
  };

  /* ================= DELETE ================= */

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?",
    );

    if (!confirmDelete) return;

    try {
      setActionLoading(id);

      const res = await api.delete(`/register/${id}`);

      if (res.status === 200) {
        setStudents((prev) => prev.filter((s) => s._id !== id));
        toast.success("Student deleted successfully");
      }
    } catch (error) {
      console.error(error);

      const message =
        error?.response?.data?.message || "Delete failed. Try again.";

      toast.error(message);
    } finally {
      setActionLoading(null);
    }
  };

  /* ================= EXPORT EXCEL ================= */

  const exportExcel = () => {
    const cleanData = filteredStudents.map((s) => ({
      Name: s.name,
      Email: s.email,
      Phone: s.phone,
      Course: s.course,
      Status: s.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(cleanData);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(workbook, "students.xlsx");

    toast.success("Excel exported");
  };

  /* ================= DOWNLOAD PDF ================= */

  const downloadPDF = (student) => {
    const doc = new jsPDF();

    doc.text("Student Registration Details", 14, 15);

    const cleanData = Object.entries(student)
      .filter(
        ([key]) => !["_id", "__v", "createdAt", "updatedAt"].includes(key),
      )
      .map(([key, value]) => [key, String(value)]);

    autoTable(doc, {
      startY: 25,
      body: cleanData,
    });

    doc.save(`${student.name}.pdf`);
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <AdminLayout title="Student Management">
        <div className={styles.loading}>Loading students...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Student Management">
      <div className={styles.page}>
        {/* HEADER */}

        <div className={styles.headerRow}>
          <h2 className={styles.title}>Student Management</h2>

          <button
            className={styles.newBtn}
            onClick={() => navigate("/admin/new-register")}
          >
            <FiPlus /> New Registration
          </button>
        </div>

        {/* STATS */}

        <div className={styles.statsGrid}>
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Approved" value={stats.approved} type="approved" />
          <StatCard label="Pending" value={stats.pending} type="pending" />
          <StatCard label="Rejected" value={stats.rejected} type="rejected" />
        </div>

        {/* CONTROLS */}

        <div className={styles.controls}>
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="all">All Courses</option>
            <option value="Leather Training">Leather Training</option>
            <option value="Roof Training">Roof Training</option>
            <option value="Panel Training">Panel Training</option>
          </select>

          <button onClick={exportExcel} className={styles.exportBtn}>
            <FiDownload /> Export Excel
          </button>
        </div>

        {/* STUDENT LIST */}

        {filteredStudents.length === 0 ? (
          <div className={styles.emptyState}>No students found.</div>
        ) : (
          <div className={styles.grid}>
            {filteredStudents.map((student) => (
              <div key={student._id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3>{student.name}</h3>

                  <span
                    className={`${styles.status} ${styles[student.status]}`}
                  >
                    {student.status}
                  </span>
                </div>

                <div className={styles.info}>
                  <p>
                    <strong>Email:</strong> {student.email}
                  </p>

                  <p>
                    <strong>Phone:</strong> {student.phone}
                  </p>

                  <p>
                    <strong>Course:</strong> {student.course}
                  </p>
                </div>

                {/* ACTION BUTTONS */}

                <div className={styles.actions}>
                  <button
                    disabled={
                      student.status === "approved" ||
                      actionLoading === student._id
                    }
                    onClick={() => updateStatus(student._id, "approved")}
                  >
                    <FiCheck />
                  </button>

                  <button
                    disabled={
                      student.status === "rejected" ||
                      actionLoading === student._id
                    }
                    onClick={() => updateStatus(student._id, "rejected")}
                  >
                    <FiX />
                  </button>

                  <button onClick={() => downloadPDF(student)}>
                    <FiDownload />
                  </button>

                  <button
                    onClick={() => handleDelete(student._id)}
                    disabled={actionLoading === student._id}
                  >
                    {actionLoading === student._id ? "..." : <FiTrash2 />}
                  </button>

                  <button
                    onClick={() => navigate(`/admin/register/${student._id}`)}
                  >
                    <FiEye />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ label, value, type }) {
  return (
    <div className={`${styles.statCard} ${type ? styles[`${type}Card`] : ""}`}>
      <span>{label}</span>
      <h3>{value}</h3>
    </div>
  );
}
