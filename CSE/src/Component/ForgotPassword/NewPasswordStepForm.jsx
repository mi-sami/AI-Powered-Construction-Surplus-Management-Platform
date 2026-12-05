import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";

const NewPasswordStepForm = ({ email, loading, error, onSubmitPassword }) => {
  const [showPass, setShowPass] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: "onChange" });

  const newPasswordValue = watch("newPassword");

  return (
    <div className="space-y-5">
      <div>
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Set new password
        </h1>
        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
          Identity verified for{" "}
          <span className="font-bold text-gray-800">{email}</span>. Create a
          strong new password below.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit((data) => onSubmitPassword(data.newPassword))}
        className="space-y-4"
      >
        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
            New Password <span className="text-purple-600">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              type={showPass ? "text" : "password"}
              placeholder="Minimum 6 characters"
              {...register("newPassword", {
                required: "New password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
              className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass((prev) => !prev)}
              className="absolute right-3 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              {showPass ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.newPassword && (
            <span className="text-red-500 text-[11px] mt-1 block">
              {errors.newPassword.message}
            </span>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-700 mb-1.5">
            Confirm New Password <span className="text-purple-600">*</span>
          </label>
          <input
            type={showPass ? "text" : "password"}
            placeholder="Re-enter new password"
            {...register("confirmPassword", {
              required: "Please confirm your new password",
              validate: (val) =>
                val === newPasswordValue || "Passwords do not match",
            })}
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20"
          />
          {errors.confirmPassword && (
            <span className="text-red-500 text-[11px] mt-1 block">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewPasswordStepForm;