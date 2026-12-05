import { useState, useEffect } from "react";
import { handleApiAction } from "../Utils/ApiHandler";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const useForgotPassword = () => {
  // Steps: "email" -> "otp" -> "reset" -> "success"
  const [step, setStep] = useState("email");
  const [targetUser, setTargetUser] = useState(null);
  const [email, setEmail] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Resend OTP Countdown Timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Step 1: ইমেইল চেক করে ৬-ডিজিট OTP জেনারেট ও পাঠানো
  const sendResetOtp = async (enteredEmail) => {
    setLoading(true);
    setError("");
    const cleanEmail = String(enteredEmail || "").toLowerCase().trim();

    try {
      // ১. ডাটাবেসে ওই ইমেইলের ইউজার আছে কি না তা যাচাই করা
      const allUsers = await handleApiAction({
        action: "GET",
        target: "users",
      });
      const usersList = Array.isArray(allUsers) ? allUsers : [];
      const foundUser = usersList.find(
        (u) => String(u.email || "").toLowerCase().trim() === cleanEmail
      );

      if (!foundUser) {
        throw new Error(
          "No registered account found with this email address."
        );
      }

      // ২. ৬-ডিজিটের র‍্যান্ডম OTP তৈরি করা
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));

      // ৩. ব্যাকএন্ড OTP API-তে email ও otp পাঠানো
      const otpRes = await fetch(`${API_BASE}/api/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          otp: otpCode,
          name: foundUser.name || "User",
          purpose: "password_reset",
        }),
      });

      const otpData = await otpRes.json();
      if (!otpRes.ok) {
        throw new Error(otpData.message || "Failed to send OTP to your email.");
      }

      setTargetUser(foundUser);
      setEmail(cleanEmail);
      setGeneratedOtp(otpCode);
      setResendCooldown(60);
      setStep("otp");
    } catch (err) {
      setError(err.message || "Something went wrong while sending OTP.");
    } finally {
      setLoading(false);
    }
  };

  // OTP পুনরায় পাঠানো
  const resendOtp = async () => {
    if (resendCooldown > 0 || !email) return;
    await sendResetOtp(email);
  };

  // Step 2: OTP ভেরিফাই করা
  const verifyResetOtp = async (enteredOtp, onClearInput) => {
    setLoading(true);
    setError("");

    try {
      // ফ্রন্টএন্ডে জেনারেট করা OTP-র সাথে মিলিয়ে দেখা
      if (String(enteredOtp).trim() !== String(generatedOtp).trim()) {
        if (onClearInput) onClearInput();
        throw new Error("Invalid verification code. Please check your email and try again.");
      }

      setStep("reset");
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: নতুন পাসওয়ার্ড ডাটাবেসে সেভ করা
  const resetPassword = async (newPassword) => {
    if (!targetUser) {
      setError("Session expired. Please start again.");
      setStep("email");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const userId = targetUser.id || targetUser._id;
      await handleApiAction({
        action: "EDIT",
        target: "users",
        payload: {
          id: userId,
          password: newPassword,
        },
      });

      setStep("success");
    } catch (err) {
      setError(err.message || "Failed to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const backToEmailStep = () => {
    setError("");
    setGeneratedOtp("");
    setStep("email");
  };

  return {
    step,
    email,
    loading,
    error,
    resendCooldown,
    sendResetOtp,
    resendOtp,
    verifyResetOtp,
    resetPassword,
    backToEmailStep,
  };
};

export default useForgotPassword;