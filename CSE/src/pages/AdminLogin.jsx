import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { handleApiAction } from "../Utils/ApiHandler";
import useAuthInfo from "../Hook/useAuthInfo"; // ✅ যুক্ত করো

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuthInfo(); // ✅ Context থেকে setUser নাও

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await handleApiAction({ action: "GET", target: "users" });
      const usersList = Array.isArray(response) ? response : response?.data || [];

      const adminUser = usersList.find(
        (u) =>
          u.email?.trim().toLowerCase() === email.trim().toLowerCase() &&
          String(u.password) === String(password) &&
          (u.role === "admin" || u.accountType === "Admin")
      );

      if (!adminUser) {
        setError("Invalid admin credentials or unauthorized access.");
        setLoading(false);
        return;
      }

      // ✅ LocalStorage এবং React Context দুটোই আপডেট করো
      localStorage.setItem("user", JSON.stringify(adminUser));
      localStorage.setItem("adminAuth", JSON.stringify(adminUser));
      setUser(adminUser);

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin Login Error:", err);
      setError("Server error. Please check console or backend server.");
    } finally {
      setLoading(false);
    }
  };
}

export default AdminLogin;
