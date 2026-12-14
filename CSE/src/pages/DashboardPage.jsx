import React from "react";
import { useTranslation } from "react-i18next";
import useDashboardAnalytics from "../Hook/useDashboardAnalytics";
import DashboardStats from "../Component/Dashboard/DashboardStats";
import DashboardPieChart from "../Component/Dashboard/DashboardPieChart";
import DashboardBarChart from "../Component/Dashboard/DashboardBarChart";
import DashboardAdvertisements from "../Component/Dashboard/DashboardAdvertisements";
import DashboardRecentOrders from "../Component/Dashboard/DashboardRecentOrders";

const DashboardPage = () => {
  const { t } = useTranslation();

  const {
    myListings,
    myOrders,
    activeAdsCount,
    awaitingAdvanceCount,
    underReviewCount,
    pieChartData,
    barChartData,
    listingsLoading,
    ordersLoading,
  } = useDashboardAnalytics();

  const isLoading = listingsLoading || ordersLoading;

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("dashboard.title")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("dashboard.subtitle")}
          </p>
        </div>

        {/* 3 Stats Cards */}
        <DashboardStats
          activeAdsCount={activeAdsCount}
          awaitingAdvanceCount={awaitingAdvanceCount}
          underReviewCount={underReviewCount}
        />

        {/* 2-Column Charts Grid: Pie Chart + Bar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 items-stretch">
          <DashboardPieChart data={pieChartData} loading={isLoading} />
          <DashboardBarChart data={barChartData} loading={isLoading} />
        </div>

        {/* Bottom 2-Column Grid: My Advertisements + Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <DashboardAdvertisements
            advertisements={myListings}
            loading={listingsLoading}
          />
          <DashboardRecentOrders orders={myOrders} loading={ordersLoading} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;