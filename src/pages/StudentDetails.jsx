import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import { toast } from "react-toastify";
import { FiArrowLeft, FiDownload } from "react-icons/fi";
import styles from "../styles/studentDetails.module.css";

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    try {
      const { data } = await api.get(`/register/${id}`);
      setStudent(data);
    } catch (err) {
      toast.error("Failed to load student");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Student Details">
        <div className={styles.loading}>Loading student details...</div>
      </AdminLayout>
    );
  }

  if (!student) {
    return (
      <AdminLayout title="Student Details">
        <div className={styles.loading}>Student not found.</div>
      </AdminLayout>
    );
  }

  const isImage =
    student.idDocument && !student.idDocument.toLowerCase().endsWith(".pdf");

  return (
    <AdminLayout title="Student Details">
      <div className={styles.page}>
        {/* Back Button */}
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back
        </button>

        <div className={styles.card}>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h2>{student.name}</h2>
              <p className={styles.course}>{student.course}</p>
            </div>

            <span className={`${styles.status} ${styles[student.status]}`}>
              {student.status}
            </span>
          </div>

          {/* Info Grid */}
          <div className={styles.grid}>
            <Info label="Email" value={student.email} />
            <Info label="Phone" value={student.phone} />
            <Info label="Age" value={student.age} />
            <Info label="Gender" value={student.gender} />
            <Info label="Education" value={student.education} />
            <Info label="Address" value={student.address} />
            <Info label="Emergency Name" value={student.emergencyName} />
            <Info label="Emergency Phone" value={student.emergencyPhone} />
          </div>

          {/* ID DOCUMENT SECTION */}
          {student.idDocument && (
            <div className={styles.documentSection}>
              <h3>ID Document</h3>

              {isImage ? (
                <div className={styles.imageWrapper}>
                  <img
                    src={student.idDocument}
                    alt="Student ID"
                    className={styles.idImage}
                  />
                </div>
              ) : (
                <iframe
                  src={student.idDocument}
                  title="Student ID"
                  className={styles.pdfPreview}
                />
              )}

              <a
                href={student.idDocument}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.downloadBtn}
              >
                <FiDownload /> Download Document
              </a>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

/* Small reusable component */
function Info({ label, value }) {
  return (
    <div className={styles.infoItem}>
      <span>{label}</span>
      <strong>{value || "-"}</strong>
    </div>
  );
}
