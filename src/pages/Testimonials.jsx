import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import styles from "../styles/testimonials.module.css";
import api from "../services/api";
import { FiTrash2, FiUpload, FiVideo } from "react-icons/fi";
import { toast } from "react-toastify";

export default function Testimonials() {
  const [items, setItems] = useState([]);

  const [form, setForm] = useState({
    name: "",
    role: "",
    message: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  const [previewImage, setPreviewImage] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [previewThumbnail, setPreviewThumbnail] = useState(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  /* ============================
  FETCH
  ============================ */

  const fetchTestimonials = async () => {
    try {
      const { data } = await api.get("/testimonials");
      setItems(data);
    } catch {
      toast.error("Failed to load testimonials");
    }
  };

  /* ============================
  FORM CHANGE
  ============================ */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ============================
  IMAGE
  ============================ */

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setVideoFile(null);
    setThumbnailFile(null);

    setPreviewImage(URL.createObjectURL(file));
    setPreviewVideo(null);
    setPreviewThumbnail(null);
  };

  /* ============================
  VIDEO
  ============================ */

  const handleVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setVideoFile(file);
    setImageFile(null);

    setPreviewVideo(URL.createObjectURL(file));
    setPreviewImage(null);
  };

  /* ============================
  THUMBNAIL
  ============================ */

  const handleThumbnail = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setThumbnailFile(file);
    setPreviewThumbnail(URL.createObjectURL(file));
  };

  /* ============================
  SUBMIT
  ============================ */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.message) {
      toast.error("Name and message required");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("role", form.role);
      formData.append("message", form.message);

      if (imageFile) formData.append("image", imageFile);
      if (videoFile) formData.append("video", videoFile);
      if (thumbnailFile) formData.append("thumbnail", thumbnailFile);

      await api.post("/testimonials", formData);

      toast.success("Testimonial uploaded");

      setForm({
        name: "",
        role: "",
        message: "",
      });

      setImageFile(null);
      setVideoFile(null);
      setThumbnailFile(null);

      setPreviewImage(null);
      setPreviewVideo(null);
      setPreviewThumbnail(null);

      fetchTestimonials();
    } catch {
      toast.error("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  /* ============================
  DELETE
  ============================ */

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this testimonial?")) return;

    try {
      await api.delete(`/testimonials/${id}`);

      toast.success("Deleted successfully");
      fetchTestimonials();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <AdminLayout title="Testimonials">
      <div className={styles.page}>
        <h2 className={styles.title}>Testimonials Management</h2>

        {/* ================= FORM ================= */}

        <form className={styles.card} onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Client Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="role"
            placeholder="Client Role (Influencer, Client, etc)"
            value={form.role}
            onChange={handleChange}
          />

          <textarea
            name="message"
            placeholder="Client message"
            value={form.message}
            onChange={handleChange}
            required
          />

          {/* IMAGE UPLOAD */}
          <label className={styles.uploadBox}>
            <FiUpload />
            Upload Image
            <input type="file" accept="image/*" hidden onChange={handleImage} />
          </label>

          {/* VIDEO UPLOAD */}
          <label className={styles.uploadBox}>
            <FiVideo />
            Upload Video
            <input type="file" accept="video/*" hidden onChange={handleVideo} />
          </label>

          {/* THUMBNAIL UPLOAD */}
          <label className={styles.uploadBox}>
            <FiUpload />
            Upload Thumbnail (Optional)
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleThumbnail}
            />
          </label>

          {/* PREVIEW */}

          {previewImage && (
            <img src={previewImage} className={styles.preview} alt="preview" />
          )}

          {previewVideo && (
            <video src={previewVideo} className={styles.preview} controls />
          )}

          {previewThumbnail && (
            <img
              src={previewThumbnail}
              className={styles.preview}
              alt="thumbnail"
            />
          )}

          <button disabled={loading} className={styles.primaryBtn}>
            {loading ? "Uploading..." : "Add Testimonial"}
          </button>
        </form>

        {/* ================= LIST ================= */}

        <div className={styles.grid}>
          {items.map((item) => (
            <div key={item._id} className={styles.itemCard}>
              {/* DISPLAY MEDIA */}

              {item.thumbnail ? (
                <img src={item.thumbnail} alt="thumbnail" />
              ) : item.video ? (
                <video src={item.video} controls />
              ) : (
                item.image && <img src={item.image} alt={item.name} />
              )}

              <div className={styles.info}>
                <h4>{item.name}</h4>
                <p>{item.role}</p>
              </div>

              <button
                className={styles.deleteBtn}
                onClick={() => handleDelete(item._id)}
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
