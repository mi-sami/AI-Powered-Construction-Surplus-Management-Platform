import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useAuthInfo from "../Hook/useAuthInfo";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import ProfileInfo from "../Component/Profilecomponent/ProfileInfo.jsx";
import AccountDetails from "../Component/Profilecomponent/AccountDetails.jsx";
import MyProjects from "../Component/Profilecomponent/MyProjects.jsx";
import { handleApiAction } from "../Utils/ApiHandler";
import { fetchUserStats } from "../Feature/userStatsSlice";
import { fetchListings, deleteListingThunk } from "../Feature/listingSlice";

const Profile = () => {
  const { t } = useTranslation();
  const { user, setUser, logOut } = useAuthInfo();
  const [loading, setLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isCompany = user?.type === "Company";

  const { activeListingsCount, ordersCount } = useSelector(
    (state) => state.userStats,
  );
  const { items: allListings, loading: listingsLoading } = useSelector(
    (state) => state.listings,
  );

  const userListings = allListings.filter(
    (item) => item.sellerId === user?.id || item.userId === user?.id,
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchUserStats(user.id));
      dispatch(fetchListings());

      setValue("name", user.name || "");
      setValue("email", user.email || "");
      setValue("phone", user.phone || "");
      setValue("address", user.address || "");
      setValue(
        "licenseOrNid",
        isCompany ? user.tradeLicenseNo || "" : user.nidNo || "",
      );
      setValue("currentPassword", "");
      setValue("newPassword", "");
      setValue("confirmNewPassword", "");
    }
  }, [user, dispatch, setValue, isCompany]);

  const handleResetForm = () => {
    setUpdateSuccess("");
    reset({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
      licenseOrNid: isCompany ? user?.tradeLicenseNo || "" : user?.nidNo || "",
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  };

  const handleLogout = () => {
    if (typeof logOut === "function") {
      logOut();
    } else {
      localStorage.removeItem("user");
      setUser(null);
    }
    navigate("/", { replace: true });
  };

  const onSubmit = async (formData) => {
    setLoading(true);
    setUpdateSuccess("");

    if (formData.newPassword) {
      if (String(formData.currentPassword) !== String(user.password)) {
        alert(t("profilePage.incorrectPassword"));
        setLoading(false);
        return;
      }
    }

    const updatePayload = {
      id: user.id,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      ...(formData.newPassword ? { password: formData.newPassword } : {}),
    };

    try {
      const updatedUserResponse = await handleApiAction({
        action: "EDIT",
        target: "users",
        payload: updatePayload,
      });

      if (updatedUserResponse) {
        const newUserData = {
          ...user,
          ...updatePayload,
          ...updatedUserResponse,
        };
        setUser(newUserData);
        localStorage.setItem("user", JSON.stringify(newUserData));

        setValue("currentPassword", "");
        setValue("newPassword", "");
        setValue("confirmNewPassword", "");

        setUpdateSuccess(
          formData.newPassword
            ? t("profilePage.profileAndPasswordUpdated")
            : t("profilePage.profileUpdated"),
        );
      }
    } catch (error) {
      console.error("Profile Update Error:", error);
      alert(t("profilePage.updateFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = () => {
    navigate("/add-advertisement");
  };

  const handleDeleteListing = async (id) => {
    try {
      await dispatch(deleteListingThunk(id)).unwrap();
      alert(t("profilePage.deleteSuccess"));
    } catch (error) {
      alert(t("profilePage.deleteFailed"));
    }
  };

  const showAbout = activeTab === "overview" || activeTab === "about";
  const showListings = activeTab === "overview" || activeTab === "listings";

  return (
    <div className="min-h-screen bg-[#f0f2f5] font-sans text-gray-900 pb-12">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-2 sm:pt-4">
        {/* Facebook-style Cover + Profile Header + Tabs */}
        <ProfileInfo
          user={user}
          activeListingsCount={activeListingsCount}
          ordersCount={ordersCount}
          handleLogout={handleLogout}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Two-Column Facebook Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Intro Card (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Intro</h3>
              <div className="space-y-2.5 text-sm text-gray-700">
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Account Type</span>
                  <span className="font-semibold text-gray-900">
                    {isCompany
                      ? t("profilePage.info.company")
                      : t("profilePage.info.individual")}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">
                    {t("profilePage.info.activeListings")}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {activeListingsCount}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">
                    {t("profilePage.info.orders")}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {ordersCount}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">
                    {t("profilePage.info.memberSince")}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {user?.createdAt ? String(user.createdAt).split("T")[0] : "[date]"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Feed / Details Column (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {showAbout && (
              <AccountDetails
                isCompany={isCompany}
                register={register}
                handleSubmit={handleSubmit}
                onSubmit={onSubmit}
                errors={errors}
                loading={loading}
                updateSuccess={updateSuccess}
                reset={handleResetForm}
                watch={watch}
              />
            )}

            {showListings && (
              <MyProjects
                projects={userListings}
                loading={listingsLoading}
                onAddProject={handleAddProject}
                onDeleteProject={handleDeleteListing}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;