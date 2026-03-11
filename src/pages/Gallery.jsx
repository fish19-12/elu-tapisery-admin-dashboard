import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import styles from "../styles/gallery.module.css";
import api from "../services/api";
import { FiUpload, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [carModel, setCarModel] = useState("");
  const [loadingImages, setLoadingImages] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  const carModels = [
    "Land Cruiser",
    "Prado",
    "Rav4",
    "Corolla",
    "Vitz",
    "Sportage",
    "Tucson",
    "Jetour",
    "Ford",
    "BYD",
  ];

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoadingImages(true);
      const { data } = await api.get("/gallery");
      setImages(data);
    } catch {
      toast.error("Failed to load images");
    } finally {
      setLoadingImages(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (!carModel) {
      toast.info("🚗 Please select a car model before choosing an image", {
        position: "top-center",
        autoClose: 2500,
      });
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!carModel) {
      toast.info("🚗 Please select a car model first", {
        position: "top-center",
        autoClose: 2500,
      });
      return;
    }

    if (!file) {
      toast.warning("🖼 Please select an image", {
        position: "top-center",
        autoClose: 2500,
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("carModel", carModel);

    try {
      await api.post("/gallery", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          setUploadProgress(percent);
        },
      });

      toast.success("✅ Image uploaded successfully");

      setFile(null);
      setPreview(null);
      setCarModel("");
      setUploadProgress(0);

      fetchImages();
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);

    try {
      await api.delete(`/gallery/${id}`);
      setImages((prev) => prev.filter((img) => img._id !== id));
      toast.success("Deleted successfully");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout title="Gallery">
      <div className={styles.page}>
        <h2 className={styles.title}>Gallery Management</h2>

        <div className={styles.uploadCard}>
          <div className={styles.uploadControls}>
            <select
              className={styles.modelSelect}
              value={carModel}
              onChange={(e) => setCarModel(e.target.value)}
            >
              <option value="">Select Car Model</option>
              {carModels.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>

            <label htmlFor="fileInput" className={styles.selectBtn}>
              <FiUpload size={18} />
              Select Image
            </label>

            <input
              id="fileInput"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              hidden
            />
          </div>

          <p className={styles.helper}>
            Select a car model before uploading an image
          </p>

          {preview && (
            <div className={styles.preview}>
              <img src={preview} alt="preview" />

              <button onClick={handleUpload} className={styles.uploadBtn}>
                {uploadProgress > 0
                  ? `Uploading ${uploadProgress}%`
                  : "Upload Image"}
              </button>

              {uploadProgress > 0 && (
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.grid}>
          {loadingImages
            ? Array(6)
                .fill(0)
                .map((_, i) => <div key={i} className={styles.skeleton}></div>)
            : images.map((img) => (
                <AnimatePresence key={img._id}>
                  <motion.div
                    className={styles.imageCard}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <img src={img.imageUrl} alt="gallery" />

                    <span className={styles.modelTag}>{img.carModel}</span>

                    <button
                      onClick={() => handleDelete(img._id)}
                      className={styles.deleteBtn}
                    >
                      {deletingId === img._id ? "..." : <FiTrash2 size={16} />}
                    </button>
                  </motion.div>
                </AnimatePresence>
              ))}
        </div>
      </div>
    </AdminLayout>
  );
}
