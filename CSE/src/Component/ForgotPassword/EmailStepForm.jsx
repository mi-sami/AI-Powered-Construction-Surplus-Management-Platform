import React from "react";
import { useForm } from "react-hook-form";
import { KeyRound, ArrowLeft } from "lucide-react";

const EmailStepForm = ({ onSubmitEmail, loading, error, onBackToLogin }) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: "onChange" });

  const emailValue = watch("email");
  const isEmailValid =
    emailValue && /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(emailValue);

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackToLogin}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign in
      </button>

      <div>
        <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Forgot password?
        </h1>
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          Enter your registered email address. We will send a 6-digit
          verification code to verify your identity.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit((data) => onSubmitEmail(data.email))}
        className="space-y-5"
      >
        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
            Registered Email Address <span className="text-purple-600">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              type="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Email address is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Please enter a valid email address",
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20 pr-8"
            />
            {isEmailValid && (
              <span className="absolute right-3 text-emerald-500 text-xs font-bold">
                ✓
              </span>
            )}
          </div>
          {errors.email && (
            <span className="text-red-500 text-[11px] mt-1 block">
              {errors.email.message}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? "Sending Verification Code..." : "Send OTP Code"}
        </button>
      </form>
    </div>
  );
};

export default EmailStepForm;