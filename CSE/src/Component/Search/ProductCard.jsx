import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { extractShortLocation } from "../Common/MapLocationPickerModal";

const ProductCard = ({ item }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const photoList =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : Array.isArray(item.image) && item.image.length > 0
      ? item.image
      : item.image
      ? [item.image]
      : [];

  const coverImage = photoList[0] || "";

  const translatedUnit = item.unit
    ? t(`materialForm.units.${item.unit}`, { defaultValue: item.unit })
    : "";

  const translatedCondition = item.condition
    ? t(`searchPage.conditions.${item.condition}`, { defaultValue: item.condition })
    : t("searchPage.conditions.Unused");

  // শুধু ঠিকানার শেষ অংশ কার্ডে দেখাবে
  const displayShortLocation =
    item.shortLocation ||
    extractShortLocation(item.location) ||
    t("searchPage.locationNotSpecified");

  return (
    <div
      onClick={() => navigate(`/product/${item.id}`)}
      className="bg-white rounded-lg border border-gray-200/90 overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Edge-to-Edge Top Product Image */}
        <div className="relative w-full h-40 bg-[#e2e0d8] flex items-center justify-center overflow-hidden">
          {coverImage ? (
            <>
              <img
                src={coverImage}
                alt={item.title}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://via.placeholder.com/400x300?text=No+Image";
                }}
                className="w-full h-full object-cover"
              />
              {photoList.length > 1 && (
                <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                  +{photoList.length - 1} photos
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-gray-500 font-medium">
              {t("searchPage.photo")}
            </span>
          )}
        </div>

        {/* Card Body Content */}
        <div className="px-3.5 pt-3 pb-1">
          <h3 className="text-sm font-bold text-gray-900 line-clamp-1 mb-1">
            {item.title}
          </h3>

          <p className="text-xs font-medium text-gray-800 mb-0.5">
            {item.quantity} {translatedUnit} • ৳{item.pricePerUnit}/{translatedUnit}
          </p>

          {/* Short Location (Last part of selected address) */}
          <p className="text-[11px] text-gray-500 line-clamp-1 mb-2">
            {displayShortLocation}
          </p>
        </div>
      </div>

      {/* Bottom Badges */}
      <div className="flex flex-wrap items-center gap-1.5 px-3.5 pb-3.5 pt-1">
        <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-full border border-gray-300 text-gray-700 bg-gray-50">
          {translatedCondition}
        </span>
        <span className="px-2.5 py-0.5 text-[10px] font-semibold rounded-full border border-emerald-600 text-emerald-700 bg-emerald-50/60">
          {t("searchPage.verifiedSeller")}
        </span>
      </div>
    </div>
  );
};

export default ProductCard;