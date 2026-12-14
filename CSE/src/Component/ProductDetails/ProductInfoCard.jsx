import React from "react";
import { useTranslation } from "react-i18next";
import { FaMapMarkerAlt, FaExternalLinkAlt } from "react-icons/fa";

const ProductInfoCard = ({ product }) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language?.startsWith("bn") ? "bn-BD" : "en-GB";

  const formatDate = (dateStr) => {
    if (!dateStr) return t("productDetails.info.immediately");
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr;
    return date.toLocaleDateString(dateLocale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const translatedCategory = product?.category
    ? t(`materialForm.categories.${product.category}`, {
        defaultValue: product.category,
      })
    : "N/A";

  const translatedUnit = product?.unit
    ? t(`materialForm.units.${product.unit}`, { defaultValue: product.unit })
    : t("dashboard.defaultUnit");

  const translatedCondition = product?.condition
    ? t(`searchPage.conditions.${product.condition}`, {
        defaultValue: product.condition,
      })
    : t("searchPage.conditions.Unused");

  const rawLocation = product?.location || "";
  const lat = Number(product?.locationLat);
  const lng = Number(product?.locationLng);
  const hasCoords =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat !== 0 &&
    lng !== 0;

  const googleMapEmbedUrl = hasCoords
    ? `https://maps.google.com/maps?ll=${lat},${lng}&z=16&output=embed`
    : rawLocation
    ? `https://maps.google.com/maps?q=${encodeURIComponent(rawLocation)}&z=15&output=embed`
    : "";

  const googleMapDirectUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : rawLocation
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rawLocation)}`
    : "";

  const specRows = [
    { label: t("productDetails.info.category"), value: translatedCategory },
    {
      label: t("productDetails.info.quantity"),
      value: `${product?.quantity || 0} ${translatedUnit}`,
    },
    { label: t("productDetails.info.condition"), value: translatedCondition },
    {
      label: t("productDetails.info.brand"),
      value: product?.brand?.trim()
        ? product.brand
        : t("productDetails.info.notSpecified"),
    },
    {
      label: t("productDetails.info.location"),
      value: rawLocation || t("productDetails.info.notSpecified"),
    },
    {
      label: t("productDetails.info.availableFrom"),
      value: formatDate(product?.availableFrom),
    },
    {
      label: t("productDetails.info.seller"),
      value: product?.sellerName || t("productDetails.info.defaultSeller"),
    },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200/80 p-6 shadow-sm h-full flex flex-col justify-between">
      <div>
        <h2 className="text-sm font-bold text-gray-900 mb-4">
          {t("productDetails.info.heading")}
        </h2>

        <div className="flex items-center justify-between pb-4 mb-2 border-b border-gray-100">
          <p className="text-xl font-bold text-gray-900">
            {t("productDetails.info.perUnit", {
              price: product?.pricePerUnit || 0,
              unit: translatedUnit,
            })}
          </p>
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#eae8e1] text-gray-700">
            {translatedCondition}
          </span>
        </div>

        <div className="divide-y divide-gray-100 text-xs">
          {specRows.map((row, index) => (
            <div
              key={index}
              className="py-3 flex items-start justify-between gap-4"
            >
              <span className="text-gray-500 font-medium shrink-0">
                {row.label}
              </span>
              <span className="text-gray-900 font-bold text-right">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {(rawLocation || hasCoords) && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-800">
              <FaMapMarkerAlt className="text-red-500" />
              <span>Pickup Location Map</span>
            </span>
            <a
              href={googleMapDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4f46e5] hover:underline"
            >
              <span>Open in Google Maps</span>
              <FaExternalLinkAlt className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="w-full h-44 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
            <iframe
              key={`${lat}-${lng}-${rawLocation}`}
              title="Material Pickup Location"
              src={googleMapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductInfoCard;