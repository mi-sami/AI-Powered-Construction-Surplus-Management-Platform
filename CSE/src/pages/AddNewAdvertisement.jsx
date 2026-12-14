import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useAuthInfo from "../Hook/useAuthInfo";
import MaterialPhotoUpload from "../Component/AddAdvertisement/MaterrialPhotoUpload.jsx";
import ProductDetailsForm from "../Component/AddAdvertisement/ProductDetailsForm.jsx";
import { addListingThunk } from "../Feature/listingSlice";

const AddNewAdvertisement = () => {
  const { t } = useTranslation();
  const { user } = useAuthInfo();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [imageUrl, setImageUrl] = useState([]);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      category: "Tiles",
      unit: "sqft",
      condition: "Unused",
      location: "",
      shortLocation: "",
      locationLat: null,
      locationLng: null,
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    const newAdvertisement = {
      ...data,
      shortLocation: data.shortLocation || data.location || "",
      locationLat:
        data.locationLat !== null && data.locationLat !== ""
          ? Number(data.locationLat)
          : null,
      locationLng:
        data.locationLng !== null && data.locationLng !== ""
          ? Number(data.locationLng)
          : null,
      sellerId: user?.id || "u1",
      sellerName: user?.name || "Verified Seller",
      sellerPhone: user?.whatsappPhone || user?.phone || "",
      image: imageUrl || "https://via.placeholder.com/400x300?text=Material+Photo",
      currency: "BDT",
      status: "pending",
      isSuspicious: false,
      createdAt: new Date().toISOString().split("T")[0],
    };

    try {
      await dispatch(addListingThunk(newAdvertisement)).unwrap();
      alert(t("addAdPage.submitSuccess"));
      navigate("/profile");
    } catch (error) {
      console.error("Failed to submit advertisement:", error);
      alert(t("addAdPage.submitError"));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    alert(t("addAdPage.draftSaved"));
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("addAdPage.title")}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {t("addAdPage.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <MaterialPhotoUpload
                onImageSelect={(urls) => setImageUrl(urls)}
                previewUrl={imageUrl}
              />
            </div>

            <div className="lg:col-span-7">
              <ProductDetailsForm
                register={register}
                errors={errors}
                loading={loading}
                onSaveDraft={handleSaveDraft}
                setValue={setValue}
                watch={watch}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNewAdvertisement;