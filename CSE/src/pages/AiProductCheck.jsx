import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  Upload,
  ScanSearch,
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
  Sparkles,
  RotateCcw,
  X,
} from "lucide-react";
import useAuthInfo from "../Hook/useAuthInfo";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const MAX_CHECKS_PER_DAY = 2;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

const AiProductCheck = ({ user: propUser, maxImages = 5 }) => {
  const { i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");

  // আপনার প্রজেক্টের useAuthInfo হুক + fallback থেকে ইউজার আইডি নেওয়া
  const { user: hookUser } = useAuthInfo();
  const authUser = useSelector((state) => state.auth?.user || state.user?.user);
  const currentUser = propUser || hookUser || authUser;

  const userId =
    currentUser?.id ||
    currentUser?._id ||
    currentUser?.email ||
    localStorage.getItem("userId") ||
    "";

  const storageKey = userId ? `ai_product_check_limit_${userId}` : "";

  const [images, setImages] = useState([]);
  const [materialHint, setMaterialHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [remainingChecks, setRemainingChecks] = useState(MAX_CHECKS_PER_DAY);

  // লোকাল স্টোরেজ থেকে এই নির্দিষ্ট ইউজারের লিমিট পড়া
  const readLocalUserLimit = (key) => {
    if (!key) return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() > parsed.resetAt) {
        localStorage.removeItem(key);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  };

  // পেজ ওপেন হলে বা ইউজার বদলালে ওই ইউজারের অবশিষ্ট চেক সংখ্যা লোড করা
  useEffect(() => {
    if (!userId) return;

    const localData = readLocalUserLimit(storageKey);
    if (localData && typeof localData.remaining === "number") {
      setRemainingChecks(localData.remaining);
    } else {
      setRemainingChecks(MAX_CHECKS_PER_DAY);
    }

    const fetchRemainingLimit = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/ai/check-limit?userId=${encodeURIComponent(userId)}`,
          {
            headers: { "x-user-id": String(userId) },
          }
        );
        const data = await res.json();
        if (typeof data.remaining === "number") {
          setRemainingChecks(data.remaining);
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              remaining: data.remaining,
              resetAt: data.resetAt || Date.now() + TWENTY_FOUR_HOURS_MS,
            })
          );
        }
      } catch {
        // সার্ভার সাময়িক অফ থাকলে লোকাল বা ডিফল্ট ২ দেখাবে
      }
    };

    fetchRemainingLimit();
  }, [userId, storageKey]);

  const compressSingleImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800;
          const scale = MAX_WIDTH / img.width;
          canvas.width = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
          canvas.height =
            img.width > MAX_WIDTH ? img.height * scale : img.height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.75));
        };
      };
    });
  };

  const handleMultipleImagesUpload = async (fileList) => {
    const validFiles = Array.from(fileList || []).filter((file) =>
      file.type.startsWith("image/")
    );
    if (!validFiles.length) return;

    setError("");
    setResult(null);

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setError(
        isBangla
          ? `সর্বোচ্চ ${maxImages}টি ছবি আপলোড করা যাবে।`
          : `You can upload up to ${maxImages} images.`
      );
      return;
    }

    const filesToProcess = validFiles.slice(0, remainingSlots);
    const compressedList = await Promise.all(
      filesToProcess.map((file) => compressSingleImage(file))
    );

    setImages((prev) => [...prev, ...compressedList]);
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (remainingChecks <= 0) {
      setError(
        isBangla
          ? "আপনার অ্যাকাউন্টের ২৪ ঘণ্টার ২ বার AI প্রোডাক্ট চেকিং লিমিট শেষ হয়ে গেছে। ২৪ ঘণ্টা পর আবার চেষ্টা করুন।"
          : "You have reached your 24-hour limit of 2 AI product checks for this account. Please try again later."
      );
      return;
    }

    if (images.length === 0) {
      setError(
        isBangla
          ? "অনুগ্রহ করে প্রথমে নির্মাণ সামগ্রীর অন্তত একটি ছবি আপলোড করুন।"
          : "Please upload at least one construction material photo first."
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/ai/check-product-condition`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userId && { "x-user-id": String(userId) }),
        },
        body: JSON.stringify({
          images,
          image: images[0],
          materialHint,
          language: isBangla ? "bn" : "en",
          userId,
        }),
      });

      const data = await res.json();

      if (res.status === 429 || data.limitReached) {
        setRemainingChecks(0);
        if (storageKey) {
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              remaining: 0,
              resetAt: data.resetAt || Date.now() + TWENTY_FOUR_HOURS_MS,
            })
          );
        }
        throw new Error(data.message);
      }

      if (!res.ok) {
        throw new Error(
          data.message ||
            (isBangla ? "AI বিশ্লেষণ ব্যর্থ হয়েছে" : "AI analysis failed")
        );
      }

      const nextRemaining =
        typeof data.remainingChecks === "number"
          ? data.remainingChecks
          : Math.max(0, remainingChecks - 1);

      setRemainingChecks(nextRemaining);

      if (storageKey) {
        const existingLocal = readLocalUserLimit(storageKey);
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            remaining: nextRemaining,
            resetAt:
              data.resetAt ||
              existingLocal?.resetAt ||
              Date.now() + TWENTY_FOUR_HOURS_MS,
          })
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          (isBangla
            ? "AI ইন্সপেকশনের সময় একটি সমস্যা হয়েছে।"
            : "Something went wrong during AI inspection.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImages([]);
    setMaterialHint("");
    setResult(null);
    setError("");
  };

  const getConditionBadgeStyle = (condition = "") => {
    const lower = condition.toLowerCase();
    if (lower.includes("unused") || lower.includes("brand new")) {
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
    }
    if (lower.includes("like new") || lower.includes("new likely")) {
      return "bg-indigo-100 text-indigo-800 border-indigo-300";
    }
    if (lower.includes("slightly used") || lower.includes("used")) {
      return "bg-amber-100 text-amber-800 border-amber-300";
    }
    return "bg-rose-100 text-rose-800 border-rose-300";
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header + Daily Limit Badge */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2">
            <ScanSearch className="w-3.5 h-3.5" />
            {isBangla
              ? "AI ভিশন কোয়ালিটি ইন্সপেক্টর"
              : "AI Vision Quality Inspector"}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isBangla
              ? "AI প্রোডাক্ট কন্ডিশন চেকিং"
              : "AI Product Condition Checking"}
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            {isBangla ? (
              <>
                যেকোনো নির্মাণ সামগ্রীর এক বা একাধিক ছবি আপলোড করুন। আমাদের AI
                পণ্যটির প্যাকেজিং, মরিচা, দাগ ও প্রান্ত বিশ্লেষণ করে এটি{" "}
                <span className="font-semibold text-gray-800">
                  অব্যবহৃত (Unused), নতুনের মতো (New Likely), ব্যবহৃত (Used), নাকি
                  ক্ষতিগ্রস্ত (Damaged)
                </span>{" "}
                তা বিস্তারিত কারণসহ জানিয়ে দেবে।
              </>
            ) : (
              <>
                Upload one or multiple photos of any construction material. Our AI
                inspects surface wear, packaging, rust, stains, and edges to
                determine whether the item is{" "}
                <span className="font-semibold text-gray-800">
                  Unused / New, New Likely, Used, or Damaged
                </span>{" "}
                along with a detailed explanation.
              </>
            )}
          </p>
        </div>

        {/* Daily Limit Status Badge */}
        <div
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
            remainingChecks > 0
              ? "bg-purple-50 text-indigo-700 border-blue-500"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {isBangla
            ? `আজকের বাকি চেক: ${remainingChecks} / ২`
            : `Remaining Today: ${remainingChecks} / 2`}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Multiple Upload & Controls */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-gray-900">
              {isBangla
                ? "১. সামগ্রীর ছবি আপলোড করুন (একাধিক)"
                : "1. Upload Material Photos (Multiple)"}
            </label>
            <span className="text-xs font-medium text-gray-500">
              {images.length} / {maxImages}
            </span>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleMultipleImagesUpload(e.dataTransfer.files);
            }}
            className="w-full min-h-64 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 p-4 flex flex-col items-center justify-center overflow-hidden relative"
          >
            {images.length > 0 ? (
              <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3">
                {images.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="relative h-28 rounded-lg border border-gray-200 bg-white overflow-hidden shadow-xs"
                  >
                    <img
                      src={imgSrc}
                      alt={`Upload ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      title={isBangla ? "ছবি মুছুন" : "Remove image"}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-gray-700">
                  {isBangla
                    ? "এখানে একাধিক ছবি ড্র্যাগ করে ছাড়ুন, অথবা নিচের বাটনে ক্লিক করুন"
                    : "Drag & drop multiple product images here, or click below"}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  {isBangla
                    ? `JPG, PNG, WEBP সাপোর্ট করে (সর্বোচ্চ ${maxImages}টি)`
                    : `Supports JPG, PNG, WEBP (Max ${maxImages} photos)`}
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-3">
            <label
              className={`px-4 py-2 bg-white border border-gray-300 text-gray-800 text-xs font-semibold rounded-md shadow-sm transition-colors ${
                images.length >= maxImages
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50 cursor-pointer"
              }`}
            >
              {images.length > 0
                ? isBangla
                  ? "আরও ছবি যোগ করুন"
                  : "Add More Photos"
                : isBangla
                ? "ছবি নির্বাচন করুন"
                : "Choose Photos"}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={images.length >= maxImages}
                onChange={(e) => {
                  handleMultipleImagesUpload(e.target.files);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isBangla ? "রিসেট" : "Reset"}
              </button>
            )}
          </div>

          {/* Optional Hint Input */}
          <div className="mt-4">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {isBangla
                ? "সামগ্রীর নাম / নোট (ঐচ্ছিক)"
                : "Material Name / Note (Optional)"}
            </label>
            <input
              type="text"
              value={materialHint}
              onChange={(e) => setMaterialHint(e.target.value)}
              placeholder={
                isBangla
                  ? "যেমন: সিরামিক ফ্লোর টাইলস, ১৬ মিমি রড, পিভিসি পাইপ..."
                  : "e.g., Ceramic floor tiles, 16mm steel rod, PVC pipe..."
              }
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Purple Gradient Action Button */}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || images.length === 0 || remainingChecks === 0}
            className="mt-5 w-full py-2.5 px-4 bg-gradient-to-r from-[#4f5bd5] via-[#6366f1] to-[#7c3aed] hover:from-[#434ec2] hover:via-[#4f46e5] hover:to-[#6d28d9] disabled:from-gray-300 disabled:via-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg shadow-md flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isBangla
                  ? "AI দিয়ে পণ্য যাচাই করা হচ্ছে..."
                  : "Inspecting Product with AI..."}
              </>
            ) : remainingChecks === 0 ? (
              <>
                <AlertTriangle className="w-4 h-4" />
                {isBangla
                  ? "আজকের ২ বারের লিমিট শেষ"
                  : "Daily Limit Reached (0/2 Left)"}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {isBangla
                  ? "প্রোডাক্ট কন্ডিশন যাচাই করুন"
                  : "Check Product Condition"}
              </>
            )}
          </button>
        </div>

        {/* Right: AI Result & Explanation */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between">
          {result ? (
            <div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 font-medium">
                    {isBangla ? "শনাক্তকৃত সামগ্রী" : "Detected Material"}
                  </p>
                  <h2 className="text-lg font-bold text-gray-900">
                    {result.detectedItem ||
                      (isBangla ? "নির্মাণ সামগ্রী" : "Construction Material")}
                  </h2>
                </div>
                <span
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${getConditionBadgeStyle(
                    result.condition
                  )}`}
                >
                  {result.condition}
                </span>
              </div>

              {/* Confidence Bar */}
              <div className="mb-5">
                <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
                  <span>
                    {isBangla ? "AI কনফিডেন্স স্কোর" : "AI Confidence Score"}
                  </span>
                  <span>{result.confidence}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#4f5bd5] to-[#7c3aed] rounded-full transition-all duration-500"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {/* Detailed Description */}
              <div className="bg-gray-50 rounded-lg border border-gray-200/80 p-4 mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[#4f5bd5]" />
                  {isBangla
                    ? `কেন AI "${result.condition}" ফলাফল দিয়েছে`
                    : `Why AI Predicted "${result.condition}"`}
                </h3>
                <p className="text-sm text-gray-800 leading-relaxed">
                  {result.description}
                </p>
              </div>

              {/* Visual Indicators */}
              {Array.isArray(result.visualIndicators) &&
                result.visualIndicators.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-700 mb-2">
                      {isBangla
                        ? "প্রধান ভিজ্যুয়াল পর্যবেক্ষণসমূহ:"
                        : "Key Visual Observations:"}
                    </h4>
                    <ul className="space-y-1.5">
                      {result.visualIndicators.map((point, i) => (
                        <li
                          key={i}
                          className="text-xs text-gray-700 flex items-start gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4f5bd5] mt-0.5 flex-shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <ScanSearch className="w-12 h-12 text-gray-300 mb-3" />
              <h3 className="text-sm font-bold text-gray-700">
                {isBangla
                  ? "এখনো কোনো ফলাফল নেই"
                  : "No Inspection Result Yet"}
              </h3>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">
                {isBangla ? (
                  <>
                    বাম পাশে সামগ্রীর এক বা একাধিক ছবি আপলোড করে{" "}
                    <span className="font-semibold">
                      "প্রোডাক্ট কন্ডিশন যাচাই করুন"
                    </span>{" "}
                    বাটনে ক্লিক করুন।
                  </>
                ) : (
                  <>
                    Upload one or more product images on the left and click{" "}
                    <span className="font-semibold">
                      "Check Product Condition"
                    </span>{" "}
                    to see if it is Unused, New Likely, Used, or Damaged.
                  </>
                )}
              </p>
            </div>
          )}

          <div className="mt-6 pt-3 border-t border-gray-100 text-[11px] text-gray-400">
            {isBangla
              ? "Zhipu Vision AI দ্বারা চালিত • ক্রেতা ও বিক্রেতাদের পণ্যের মান যাচাইয়ে সহায়ক"
              : "Powered by Zhipu Vision AI • Helps buyers & sellers verify surplus material quality"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiProductCheck;