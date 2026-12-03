import React from "react";
import { useTranslation } from "react-i18next";
import { PackageCheck, Loader2 } from "lucide-react";
import { useOrderHistory } from "../Hook/MyOrder/useOrderHistory";
import OrderListCard from "../Component/Orders/OrderListCard";
import OrderDetailsPanel from "../Component/Orders/OrderDetailsPanel";

const ReceivedOrdersPage = () => {
  const { i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");

  const {
    orders,
    stats,
    loading,
    actionLoadingId,
    error,
    activeTab,
    setActiveTab,
    selectedOrder,
    setSelectedOrderId,
    handleRequestCompletion,
  } = useOrderHistory("seller");

  const tabs = [
    {
      key: "all",
      label: isBangla ? `সব প্রাপ্ত অর্ডার (${stats.all})` : `All Received (${stats.all})`,
    },
    {
      key: "in_progress",
      label: isBangla
        ? `চলমান (${stats.in_progress})`
        : `In Progress (${stats.in_progress})`,
    },
    {
      key: "completed",
      label: isBangla
        ? `সম্পন্ন (${stats.completed})`
        : `Completed (${stats.completed})`,
    },
    {
      key: "cancelled",
      label: isBangla
        ? `বাতিল (${stats.cancelled})`
        : `Cancelled (${stats.cancelled})`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-2">
            <PackageCheck className="w-3.5 h-3.5" />
            {isBangla ? "বিক্রেতা অর্ডার ম্যানেজমেন্ট" : "Seller Order Management"}
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isBangla ? "প্রাপ্ত অর্ডার (Received Orders)" : "Received Orders"}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {isBangla
              ? "আপনার বিজ্ঞাপিত পণ্যের যে অর্ডারগুলো এসেছে তা এখানে দেখুন। পণ্য বুঝিয়ে দেওয়ার পর Completed বাটনে ক্লিক করে ক্রেতার সম্মতি নিন।"
              : "View orders placed on your listed materials. Click 'Mark Order as Completed' once delivered to notify the buyer for confirmation."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeTab === tab.key
                  ? "bg-gradient-to-r from-[#4f5bd5] via-[#6366f1] to-[#7c3aed] text-white shadow-sm"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#4f5bd5]" />
            <span className="text-sm font-medium">
              {isBangla ? "অর্ডার লোড হচ্ছে..." : "Loading received orders..."}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              {orders.length > 0 ? (
                orders.map((order) => {
                  const id = order.id || order._id;
                  const isSelected =
                    String(selectedOrder?.id || selectedOrder?._id) === String(id);
                  return (
                    <OrderListCard
                      key={id}
                      order={order}
                      isSelected={isSelected}
                      onSelect={setSelectedOrderId}
                      isBangla={isBangla}
                    />
                  );
                })
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 text-xs">
                  {isBangla
                    ? "আপনার পণ্যের জন্য এখনো কোনো অর্ডার আসেনি।"
                    : "No received orders found in this category."}
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <OrderDetailsPanel
                order={selectedOrder}
                mode="seller"
                actionLoadingId={actionLoadingId}
                onRequestCompletion={handleRequestCompletion}
                isBangla={isBangla}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceivedOrdersPage;