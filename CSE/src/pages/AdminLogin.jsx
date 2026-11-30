import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Mail, Lock, AlertCircle, ArrowLeft } from "lucide-react";
import { handleApiAction } from "../Utils/ApiHandler";
import useAuthInfo from "../Hook/useAuthInfo";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuthInfo();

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

      // LocalStorage এবং React Context দুটোই আপডেট করা হচ্ছে
      localStorage.setItem("user", JSON.stringify(adminUser));
      localStorage.setItem("adminAuth", JSON.stringify(adminUser));
      if (setUser) setUser(adminUser);

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin Login Error:", err);
      setError("Server error. Please check console or backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#0d081a] relative overflow-hidden font-sans">
      {/* Ambient Purple Glow */}
      <div className="absolute -top-32 -left-32 w-[450px] h-[450px] rounded-full bg-purple-700/25 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-[450px] h-[450px] rounded-full bg-violet-600/25 blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-[#faf8ff] rounded-2xl shadow-2xl border border-purple-200/40 overflow-hidden">
        {/* Top Dark Header */}
        <div className="bg-gradient-to-r from-[#1f0944] via-[#3b127a] to-[#5b21b6] px-8 py-6 text-white">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/15 text-purple-100 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Restricted Admin Portal
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Admin Sign In
          </h1>
          <p className="text-xs text-purple-200/80 mt-1">
            Surplus Exchange Control Panel
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleAdminLogin} className="p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
              Admin Email <span className="text-purple-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@surplusx.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
              Password <span className="text-purple-600">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-800 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-6 rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Access Dashboard"}
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-purple-700 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;