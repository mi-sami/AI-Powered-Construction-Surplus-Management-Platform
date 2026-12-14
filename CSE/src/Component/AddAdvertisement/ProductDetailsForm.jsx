import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { FaMapMarkerAlt } from "react-icons/fa";
import MapLocationPickerModal from "../Common/MapLocationPickerModal";

const ProductDetailsForm = ({
  register,
  errors,
  loading,
  onSaveDraft,
  isEditMode = false,
  setValue,
  watch,
}) => {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");
  const [isMapOpen, setIsMapOpen] = useState(false);

  const currentLocation = watch ? watch("location") : "";
  const currentLat = watch ? watch("locationLat") : null;
  const currentLng = watch ? watch("locationLng") : null;

  const handleMapSelect = ({ location, shortLocation, lat, lng }) => {
    if (typeof setValue === "function") {
      setValue("location", location, { shouldValidate: true, shouldDirty: true });
      setValue("shortLocation", shortLocation);
      setValue("locationLat", lat);
      setValue("locationLng", lng);
    } else {
      // যদি প্যারেন্ট থেকে setValue পাস না করা থাকে তবুও ইনপুট আপডেট হবে
      const inputEl = document.querySelector('input[name="location"]');
      if (inputEl) {
        const nativeSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value"
        ).set;
        nativeSetter.call(inputEl, location);
        inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200/80 p-6 sm:p-8 shadow-sm">
      <h3 className="text-base font-bold text-gray-900 mb-5">
        {isEditMode
          ? t("materialForm.detailsTitleEdit")
          : t("materialForm.detailsTitleCreate")}
      </h3>

      <div className="space-y-4">
        {/* Status Option (Only visible in Edit Mode) */}
        {isEditMode && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.status")}
            </label>
            <select
              {...register("status")}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="available">{t("materialForm.available")}</option>
              <option value="reserved">{t("materialForm.reserved")}</option>
            </select>
          </div>
        )}

        {/* Product Name */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            {t("materialForm.productName")}
          </label>
          <input
            type="text"
            placeholder={t("materialForm.productNamePlaceholder")}
            {...register("title", {
              required: t("materialForm.productNameRequired"),
            })}
            className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          />
          {errors?.title && (
            <span className="text-red-500 text-xs mt-1 block">
              {errors.title.message}
            </span>
          )}
        </div>

        {/* Product Type */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            {t("materialForm.productType")}
          </label>
          <select
            {...register("category", { required: true })}
            className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          >
            <option value="Tiles">{t("materialForm.categories.Tiles")}</option>
            <option value="Bricks">{t("materialForm.categories.Bricks")}</option>
            <option value="Cement">{t("materialForm.categories.Cement")}</option>
            <option value="Steel">{t("materialForm.categories.Steel")}</option>
            <option value="Pipes">{t("materialForm.categories.Pipes")}</option>
            <option value="Paint">{t("materialForm.categories.Paint")}</option>
            <option value="Sanitary items">
              {t("materialForm.categories.Sanitary items")}
            </option>
          </select>
        </div>

        {/* Quantity & Unit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.quantity")}
            </label>
            <input
              type="number"
              placeholder="500"
              {...register("quantity", { required: true, valueAsNumber: true })}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.unit")}
            </label>
            <select
              {...register("unit")}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="sqft">{t("materialForm.units.sqft")}</option>
              <option value="bags">{t("materialForm.units.bags")}</option>
              <option value="pcs">{t("materialForm.units.pcs")}</option>
              <option value="ton">{t("materialForm.units.ton")}</option>
              <option value="liter">
                {t("materialForm.units.liter", {
                  defaultValue: isBangla ? "লিটার" : "Liter",
                })}
              </option>
            </select>
          </div>
        </div>

        {/* Condition & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.condition")}
            </label>
            <select
              {...register("condition")}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="Unused">{t("materialForm.conditions.Unused")}</option>
              <option value="Used - Good">
                {t("materialForm.conditions.Used - Good")}
              </option>
              <option value="Scrap / Surplus">
                {t("materialForm.conditions.Scrap / Surplus")}
              </option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.pricePerUnit")}
            </label>
            <input
              type="number"
              placeholder="55"
              {...register("pricePerUnit", {
                required: true,
                valueAsNumber: true,
              })}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            />
          </div>
        </div>

        {/* Brand & Location (With Google/Interactive Map Picker) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {t("materialForm.brand")}
            </label>
            <input
              type="text"
              placeholder={t("materialForm.brandPlaceholder")}
              {...register("brand")}
              className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-gray-700">
                {t("materialForm.location")} <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsMapOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4f46e5] hover:text-[#3730a3] cursor-pointer"
              >
                <FaMapMarkerAlt className="text-red-500" />
                <span>Select from Map</span>
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                readOnly
                onClick={() => setIsMapOpen(true)}
                placeholder="Click to select location on map..."
                {...register("location", { required: true })}
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded text-sm text-gray-900 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
              />
              <button
                type="button"
                onClick={() => setIsMapOpen(true)}
                title="Pick location on map"
                className="px-3 py-2 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded text-xs font-semibold shrink-0 cursor-pointer"
              >
                <FaMapMarkerAlt />
              </button>
            </div>
            {/* Hidden coordinate & shortLocation fields */}
            <input type="hidden" {...register("shortLocation")} />
            <input type="hidden" {...register("locationLat")} />
            <input type="hidden" {...register("locationLng")} />
          </div>
        </div>

        {/* Amount of Advance */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            {t("materialForm.advanceAmount")} <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            step="any"
            placeholder={t("materialForm.advancePlaceholder")}
            {...register("advanceAmount", {
              required: t("materialForm.advanceRequired"),
              min: {
                value: 0,
                message: t("materialForm.advanceNegative"),
              },
            })}
            className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          />
          <p className="text-[11px] text-gray-500 mt-1">
            {t("materialForm.advanceHint")}
          </p>
          {errors?.advanceAmount && (
            <span className="text-red-500 text-xs mt-1 block">
              {errors.advanceAmount.message}
            </span>
          )}
        </div>

        {/* Available from */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            {t("materialForm.availableFrom")}
          </label>
          <input
            type="date"
            {...register("availableFrom")}
            className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            {t("materialForm.description")}
          </label>
          <textarea
            rows="3"
            {...register("description")}
            className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          ></textarea>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3 pt-3">
          <button
            type="submit"
            disabled={loading}
            className={`px-5 py-2.5 text-white text-xs font-semibold rounded-full transition-colors cursor-pointer ${
              isEditMode
                ? "bg-[#1b5e3a] hover:bg-[#14472c]"
                : "bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce]"
            }`}
          >
            {loading
              ? t("materialForm.processing")
              : isEditMode
                ? t("materialForm.saveChanges")
                : t("materialForm.publishAd")}
          </button>

          {onSaveDraft && (
            <button
              type="button"
              onClick={onSaveDraft}
              className="px-5 py-2.5 bg-[#eae9e5] hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-full transition-colors cursor-pointer"
            >
              {isEditMode ? t("materialForm.cancel") : t("materialForm.saveDraft")}
            </button>
          )}
        </div>

        <p className="text-[11px] text-gray-400 mt-2 leading-tight">
          {isEditMode
            ? t("materialForm.editNotice")
            : t("materialForm.createNotice")}
        </p>
      </div>

      {/* Interactive Map Picker Modal */}
      <MapLocationPickerModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onSelectLocation={handleMapSelect}
        initialLocation={currentLocation}
        initialCoords={
          currentLat && currentLng
            ? { lat: Number(currentLat), lng: Number(currentLng) }
            : null
        }
      />
    </div>
  );
};

export default ProductDetailsForm;