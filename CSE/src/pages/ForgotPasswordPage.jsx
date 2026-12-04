import React from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Sparkles } from "lucide-react";
import useForgotPassword from "../Hook/useForgotPassword";
import EmailStepForm from "../Component/ForgotPassword/EmailStepForm";
import OtpStepForm from "../Component/ForgotPassword/OtpStepForm";
import NewPasswordStepForm from "../Component/ForgotPassword/NewPasswordStepForm";
import sideBgImg from "../assets/pexels-mart-production-7709283.jpg";
import Logo from "../assets/surplusx_logo_transparent_white_text.png";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const {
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
  } = useForgotPassword();

  const stepsList = [
    { key: "email", label: "1. Email" },
    { key: "otp", label: "2. Verify OTP" },
    { key: "reset", label: "3. New Password" },
  ];

  const currentStepIndex =
    step === "success"
      ? 3
      : stepsList.findIndex((item) => item.key === step);

  return (
    <div className="min-h-screen bg-[#f7f6f2] flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-xl border border-gray-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
        {/* Left Side: Form Steps */}
        <div className="md:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-purple-700 bg-purple-100/80 px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3 h-3" /> Account Recovery
            </span>

            {/* 3-Step Progress Indicator */}
            {step !== "success" && (
              <div className="flex items-center gap-2 mb-6">
                {stepsList.map((item, idx) => {
                  const isCompleted = idx < currentStepIndex;
                  const isActive = idx === currentStepIndex;
                  return (
                    <div key={item.key} className="flex-1">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          isCompleted || isActive
                            ? "bg-gradient-to-r from-[#5b21b6] to-[#9333ea]"
                            : "bg-gray-200"
                        }`}
                      />
                      <span
                        className={`block text-[10px] mt-1 font-semibold ${
                          isActive
                            ? "text-purple-700"
                            : isCompleted
                              ? "text-emerald-600"
                              : "text-gray-400"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {step === "email" && (
              <EmailStepForm
                onSubmitEmail={sendResetOtp}
                loading={loading}
                error={error}
                onBackToLogin={() => navigate("/login")}
              />
            )}

            {step === "otp" && (
              <OtpStepForm
                email={email}
                loading={loading}
                error={error}
                resendCooldown={resendCooldown}
                onVerify={verifyResetOtp}
                onResend={resendOtp}
                onBack={backToEmailStep}
              />
            )}

            {step === "reset" && (
              <NewPasswordStepForm
                email={email}
                loading={loading}
                error={error}
                onSubmitPassword={resetPassword}
              />
            )}

            {step === "success" && (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900">
                  Password updated!
                </h2>
                <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                  Your password for{" "}
                  <span className="font-bold text-gray-800">{email}</span> has
                  been changed successfully. You can now sign in with your new
                  password.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="px-8 py-2.5 rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-purple-600/30 transition-all cursor-pointer"
                  >
                    Go to Sign in →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Matching Purple Brand Panel */}
        <div
          className="hidden md:flex md:col-span-6 flex-col justify-between relative text-white overflow-hidden p-12"
          style={{
            clipPath: "polygon(9% 0, 100% 0, 100% 100%, 0 100%)",
          }}
        >
          <img
            src={sideBgImg}
            alt="Surplus Exchange Security"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#1b0b3b] via-[#4c1d95] to-[#7e22ce] opacity-95" />

          <div
            onClick={() => navigate("/")}
            className="relative z-20 self-end cursor-pointer"
          >
            <img
              src={Logo}
              alt="Surplus Exchange Logo"
              className="h-11 w-auto object-contain"
            />
          </div>

          <div className="relative z-20 my-auto pl-6">
            <h2 className="text-4xl font-serif font-medium leading-[1.15] tracking-tight">
              Two-step
              <br />
              recovery.
            </h2>
            <p className="mt-4 text-sm text-purple-100/80 leading-relaxed max-w-xs">
              We verify your registered email with a one-time passcode before
              allowing any password changes to keep your listings and orders
              safe.
            </p>
          </div>

          <div className="relative z-20 pl-6 text-[11px] text-purple-200/70">
            SurplusX Account Security
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;