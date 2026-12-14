import React from "react";
import { useTranslation } from "react-i18next";

const DashboardStats = ({
  activeAdsCount = 0,
  awaitingAdvanceCount = 0,
  underReviewCount = 0,
}) => {
  const { t } = useTranslation();

  const stats = [
    {
      label: t("dashboard.stats.activeAds"),
      count: activeAdsCount,
      titleClass: "text-emerald-700",
      valueClass: "text-emerald-600",
      borderClass: "border-emerald-400",
      shadowClass: "shadow-[0_6px_18px_-4px_rgba(5,150,105,0.22)] hover:shadow-[0_10px_24px_-4px_rgba(5,150,105,0.3)]",
    },
    {
      label: t("dashboard.stats.awaitingAdvance"),
      count: awaitingAdvanceCount,
      titleClass: "text-purple-700",
      valueClass: "text-purple-600",
      borderClass: "border-purple-400",
      shadowClass: "shadow-[0_6px_18px_-4px_rgba(147,51,234,0.22)] hover:shadow-[0_10px_24px_-4px_rgba(147,51,234,0.3)]",
    },
    {
      label: t("dashboard.stats.underReview"),
      count: underReviewCount,
      titleClass: "text-amber-700",
      valueClass: "text-amber-500",
      borderClass: "border-amber-400",
      shadowClass: "shadow-[0_6px_18px_-4px_rgba(217,119,6,0.24)] hover:shadow-[0_10px_24px_-4px_rgba(217,119,6,0.32)]",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`bg-white rounded-lg border-2 ${stat.borderClass} ${stat.shadowClass} p-5 transition-shadow duration-200`}
        >
          <p className={`text-xs font-semibold mb-2 ${stat.titleClass}`}>
            {stat.label}
          </p>
          <p className={`text-3xl font-bold ${stat.valueClass}`}>
            {stat.count}
          </p>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;