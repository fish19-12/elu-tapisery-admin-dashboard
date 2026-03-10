import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import api from "../services/api";
import styles from "../styles/AdminTraining.module.css";
import { toast } from "react-toastify";
import { FiUpload, FiTrash2 } from "react-icons/fi";

export default function Training() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [level, setLevel] = useState("Beginner");

  const [video, setVideo] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  /* =========================
     FETCH COURSES
     ========================= */

  const fetchCourses = async () => {
    try {
      const res = await api.get("/training");
      setCourses(res.data);
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     UPLOAD COURSE
     ========================= */

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!video) {
      toast.error("Please upload a training video");
      return;
    }

    const formData = new FormData();

    formData.append("title", title);
    formData.append("description", description);
    formData.append("duration", duration);
    formData.append("level", level);
    formData.append("video", video);

    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    try {
      setUploading(true);

      await api.post("/training", formData);

      toast.success("Training course uploaded");

      setTitle("");
      setDescription("");
      setDuration("");
      setLevel("Beginner");
      setVideo(null);
      setThumbnail(null);

      fetchCourses();
    } catch (err) {
      toast.error("Upload failed");
      console.log(err);
    } finally {
      setUploading(false);
    }
  };

  /* =========================
     DELETE COURSE
     ========================= */

  const deleteCourse = async (id) => {
    const confirm = window.confirm("Delete this course?");

    if (!confirm) return;

    try {
      await api.delete(`/training/${id}`);

      setCourses((prev) => prev.filter((c) => c._id !== id));

      toast.success("Course deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <AdminLayout title="Training Management">
      {/* ================= Upload Course ================= */}

      <div className={styles.uploadCard}>
        <h2 className={styles.sectionTitle}>Upload New Training Course</h2>

        <form onSubmit={handleUpload} className={styles.form}>
          <input
            type="text"
            placeholder="Course Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Course Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Course Duration (ex: 3 Weeks)"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />

          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <label className={styles.fileLabel}>
            Upload Video
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideo(e.target.files[0])}
              required
            />
          </label>

          <label className={styles.fileLabel}>
            Upload Thumbnail (optional)
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnail(e.target.files[0])}
            />
          </label>

          <button type="submit" disabled={uploading}>
            <FiUpload />
            {uploading ? "Uploading..." : "Upload Course"}
          </button>
        </form>
      </div>

      {/* ================= Course List ================= */}

      <div className={styles.courseSection}>
        <h2 className={styles.sectionTitle}>All Training Courses</h2>

        {loading ? (
          <p className={styles.stateText}>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className={styles.stateText}>No courses uploaded yet</p>
        ) : (
          <div className={styles.grid}>
            {courses.map((course) => (
              <div key={course._id} className={styles.card}>
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className={styles.thumbnail}
                  />
                ) : (
                  <video src={course.video} className={styles.video} controls />
                )}

                <div className={styles.cardContent}>
                  <h3>{course.title}</h3>

                  <p>{course.description}</p>

                  <div className={styles.meta}>
                    <span>{course.duration}</span>
                    <span>{course.level}</span>
                  </div>

                  <button
                    className={styles.deleteBtn}
                    onClick={() => deleteCourse(course._id)}
                  >
                    <FiTrash2 /> Delete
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
