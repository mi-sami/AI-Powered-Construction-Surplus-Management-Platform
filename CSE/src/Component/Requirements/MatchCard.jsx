import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sparkles } from "lucide-react";

const MatchCard = ({ item, isTopPick = false }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { matchPercentage, breakdown, aiReason } = item;

  const progressBars = [
    {
      label: t("requirementsPage.card.materialType"),
      matched: breakdown.productType,
    },
    { label: t("requirementsPage.card.quantity"), matched: breakdown.quantity },
    { label: t("requirementsPage.card.price"), matched: breakdown.price },
    { label: t("requirementsPage.card.location"), matched: breakdown.location },
  ];

  const translatedUnit = item.unit
    ? t(`materialForm.units.${item.unit}`, { defaultValue: item.unit })
    : "";

  return (
    <div
      className={`bg-white rounded-lg p-6 shadow-sm transition-all ${
        isTopPick
          ? "border-2 border-purple-500/70 ring-2 ring-purple-100"
          : "border border-gray-200/80"
      }`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
            {isTopPick && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                <Sparkles className="w-3 h-3 text-purple-600" /> AI Top Pick
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {item.quantity} {translatedUnit} • ৳{item.pricePerUnit}/
            {translatedUnit} •{" "}
            {item.location || t("requirementsPage.card.locationNA")}
          </p>
        </div>

        <div className="text-right flex-shrink-0">
          <p className="text-2xl font-bold text-gray-900 leading-none">
            {matchPercentage}%
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            {t("requirementsPage.card.match")}
          </p>
        </div>
      </div>

      {/* Zhipu AI Insight Box */}
      {aiReason && (
        <div className="mb-4 px-3.5 py-2 rounded-lg bg-purple-50/80 border border-purple-200/70 text-xs text-purple-950 flex items-start gap-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
          <span>{aiReason}</span>
        </div>
      )}

      {/* 4 Progress Bars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mb-5">
        {progressBars.map((bar, idx) => (
          <div key={idx}>
            <div className="flex justify-between text-[11px] text-gray-600 mb-1">
              <span>{bar.label}</span>
              <span className="font-medium text-gray-400">
                {bar.matched
                  ? t("requirementsPage.card.matched")
                  : t("requirementsPage.card.partial")}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#ebe8e0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2b3036] rounded-full transition-all duration-300"
                style={{ width: bar.matched ? "95%" : "35%" }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={() => navigate(`/product/${item.id || item._id}`)}

        className="px-6 py-2.5 text-xs font-bold tracking-wider rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white shadow-md shadow-[#4f5bd5]/25 transition-all cursor-pointer"

      >
        {t("requirementsPage.card.viewAndOrder")}
      </button>
    </div>
  );
};

export default MatchCard;