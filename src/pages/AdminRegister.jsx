import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../components/AdminLayout";
import styles from "../styles/adminRegister.module.css";
import api from "../services/api";
import { toast } from "react-toastify";

export default function AdminRegister() {
  const navigate = useNavigate();

  const initialState = {
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    course: "",
    address: "",
    education: "",
    emergencyName: "",
    emergencyPhone: "",
  };

  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number(form.age) < 18) {
      return toast.error("Student must be 18+");
    }

    try {
      setLoading(true);
      await api.post("/register", form);
      toast.success("Student Registered Successfully 🎉");
      navigate("/admin/register");
    } catch {
      toast.error("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="New Student Registration">
      <div className={styles.page}>
        <div className={styles.card}>
          <h2 className={styles.title}>Register New Student</h2>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.grid}>
              <input
                name="name"
                placeholder="Full Name"
                onChange={handleChange}
                required
              />
              <input
                name="email"
                type="email"
                placeholder="Email"
                onChange={handleChange}
                required
              />
              <input
                name="phone"
                placeholder="Phone"
                onChange={handleChange}
                required
              />
              <input
                name="age"
                type="number"
                placeholder="Age"
                onChange={handleChange}
                required
              />

              <select name="gender" onChange={handleChange} required>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>

              <select name="course" onChange={handleChange} required>
                <option value="">Select Course</option>
                <option value="Leather Training">Leather Training</option>
                <option value="Roof Training">Roof Training</option>
                <option value="Panel Training">Panel Training</option>
              </select>
            </div>

            <textarea
              name="address"
              placeholder="Full Address"
              onChange={handleChange}
              required
            />

            <button disabled={loading} className={styles.submitBtn}>
              {loading ? "Registering..." : "Register Student"}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
