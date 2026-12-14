import React, { useRef, useState } from "react";
import { FaCamera, FaSpinner, FaTachometerAlt, FaSignOutAlt, FaMapMarkerAlt, FaCalendarAlt, FaBoxOpen, FaShoppingBag } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import useAuthInfo from "../../Hook/useAuthInfo";
import { handleApiAction } from "../../Utils/ApiHandler";

const ProfileInfo = ({
  user,
  activeListingsCount = 0,
  ordersCount = 0,
  handleLogout,
  activeTab = "overview",
  setActiveTab = () => {},
}) => {
  const { t } = useTranslation();
  const { setUser } = useAuthInfo();
  const navigate = useNavigate();

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleImageUpload = (e, fieldName, setLoadingState) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert(t("profilePage.info.invalidImage"));
      e.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert(t("profilePage.info.imageTooLarge"));
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result;
      setLoadingState(true);

      try {
        const updatedUserResponse = await handleApiAction({
          action: "EDIT",
          target: "users",
          payload: {
            id: user.id,
            [fieldName]: base64Image,
          },
        });

        const updatedUser = {
          ...user,
          ...(updatedUserResponse || {}),
          [fieldName]: base64Image,
        };

        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      } catch (error) {
        console.error(`${fieldName} Upload Error:`, error);
        alert(t("profilePage.info.avatarFailed"));
      } finally {
        setLoadingState(false);
        e.target.value = "";
      }
    };

    reader.readAsDataURL(file);
  };

  const translatedType =
    user?.type === "Company"
      ? t("profilePage.info.company")
      : t("profilePage.info.individual");

  const translatedStatus =
    user?.status?.toLowerCase() === "pending"
      ? t("profilePage.info.pending")
      : t("profilePage.info.approved");

  const formattedDate = user?.createdAt
    ? String(user.createdAt).split("T")[0]
    : "[date]";

  return (
    <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden mb-6">
      {/* Hidden File Inputs */}
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(e, "coverPhoto", setUploadingCover)}
        className="hidden"
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(e, "avatar", setUploadingAvatar)}
        className="hidden"
      />

      {/* Cover Photo Banner */}
      <div className="relative h-48 sm:h-64 w-full bg-gradient-to-r from-[#312e81] via-[#4f46e5] to-[#7c3aed]">
        {user?.coverPhoto ? (
          <img
            src={user.coverPhoto}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-20 select-none">
            <span className="text-2xl sm:text-4xl font-extrabold tracking-widest text-white uppercase">
              SurplusX Marketplace
            </span>
          </div>
        )}

        {/* Update Cover Photo Button (Bottom Right like FB) */}
        <button
          type="button"
          onClick={() => !uploadingCover && coverInputRef.current?.click()}
          disabled={uploadingCover}
          className="absolute bottom-3 right-3 sm:bottom-4 sm:right-6 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-gray-100 text-gray-900 text-xs sm:text-sm font-semibold shadow-md transition cursor-pointer disabled:opacity-60"
        >
          {uploadingCover ? (
            <FaSpinner className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FaCamera className="w-3.5 h-3.5" />
          )}
          <span>Update Cover Photo</span>
        </button>
      </div>

      {/* Profile Header Info Row (Facebook Style) */}
      <div className="px-5 sm:px-8 pb-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
          {/* Avatar + Name + Badges + Bio/Meta */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            {/* Overlapping Avatar */}
            <div
              onClick={() => !uploadingAvatar && avatarInputRef.current?.click()}
              title={t("profilePage.info.uploadTitle")}
              className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white bg-[#e8e6df] shadow-md flex items-center justify-center cursor-pointer group shrink-0 mx-auto sm:mx-0"
            >
              <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user?.name || "Profile"}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                ) : (
                  <span className="text-4xl font-bold text-gray-700">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "I"}
                  </span>
                )}
              </div>

              <span className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-900 flex items-center justify-center border-2 border-white shadow transition">
                {uploadingAvatar ? (
                  <FaSpinner className="w-4 h-4 animate-spin text-[#4f46e5]" />
                ) : (
                  <FaCamera className="w-4 h-4" />
                )}
              </span>
            </div>

            {/* Name, Badges & Sub-info */}
            <div className="text-center sm:text-left mt-1 sm:mt-16 sm:pt-3 sm:pb-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-snug">
                  {user?.name || t("profilePage.info.defaultName")}
                </h2>
                <span className="px-3 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold rounded-full">
                  {translatedType}
                </span>
                <span className="px-3 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-semibold rounded-full">
                  {translatedStatus}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-gray-600 font-medium mt-1">
                {activeListingsCount} {t("profilePage.info.activeListings")} •{" "}
                {ordersCount} {t("profilePage.info.orders")}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-gray-500 mt-1.5">
                {user?.address && (
                  <span className="inline-flex items-center gap-1">
                    <FaMapMarkerAlt className="text-gray-400" />
                    {user.address}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <FaCalendarAlt className="text-gray-400" />
                  {t("profilePage.info.memberSince")}: {formattedDate}
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Buttons (Like FB Dashboard & Edit/Logout) */}
          <div className="flex items-center justify-center sm:justify-start md:justify-end gap-2.5 pb-1">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <FaTachometerAlt className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <FaSignOutAlt className="w-3.5 h-3.5" />
              <span>{t("profilePage.info.logOut")}</span>
            </button>
          </div>
        </div>

        {/* Facebook-style Navigation Tabs */}
        <div className="border-t border-gray-200 pt-1 flex items-center gap-1 sm:gap-2 overflow-x-auto">
          {[
            { id: "overview", label: "All / Overview" },
            { id: "about", label: t("profilePage.account.heading") },
            { id: "listings", label: t("profilePage.ads.heading") },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-[3px] whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "border-[#4f46e5] text-[#4f46e5]"
                    : "border-transparent text-gray-600 hover:bg-gray-100/80 rounded-t-lg"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProfileInfo;