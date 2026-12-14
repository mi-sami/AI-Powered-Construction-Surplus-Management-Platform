/**
 * লগইন করা ইউজারের বিজ্ঞাপন ও রিসিভ করা অর্ডারের ওপর ভিত্তি করে
 * Stats, Pie Chart এবং Bar Chart-এর ডেটা তৈরি করে।
 */
export const buildDashboardAnalytics = ({
  allListings = [],
  orders = [],
  userId,
  defaultMaterialTitle = "Material",
  defaultUnit = "unit",
}) => {
  const normalizedUserId = userId ? String(userId) : "";

  // ইউজারের নিজের বিজ্ঞাপনসমূহ
  const myListings = allListings.filter(
    (item) => String(item.sellerId) === normalizedUserId
  );

  // ইউজার যে অর্ডারগুলো রিসিভ করেছেন (Seller হিসেবে)
  const receivedOrders = orders
    .filter((order) => String(order.sellerId) === normalizedUserId)
    .map((order) => {
      const matchedListing = allListings.find(
        (l) => String(l.id || l._id) === String(order.listingId)
      );
      return {
        ...order,
        materialTitle: matchedListing?.title || defaultMaterialTitle,
        unit: matchedListing?.unit || defaultUnit,
      };
    });

  // Buyer অথবা Seller হিসেবে সব অর্ডার (Recent Orders লিস্টের জন্য)
  const myOrders = orders
    .filter(
      (order) =>
        String(order.buyerId) === normalizedUserId ||
        String(order.sellerId) === normalizedUserId
    )
    .map((order) => {
      const matchedListing = allListings.find(
        (l) => String(l.id || l._id) === String(order.listingId)
      );
      return {
        ...order,
        materialTitle: matchedListing?.title || defaultMaterialTitle,
        unit: matchedListing?.unit || defaultUnit,
      };
    });

  // Stats Counts
  const activeAdsCount = myListings.filter(
    (item) => String(item.status || "").toLowerCase() === "available"
  ).length;

  const pendingAdsCount = myListings.filter((item) => {
    const st = String(item.status || "").toLowerCase();
    return st === "pending" || st === "under review";
  }).length;

  const rejectedOrSuspendedAdsCount = myListings.filter((item) => {
    const st = String(item.status || "").toLowerCase();
    return st === "rejected" || st === "suspended";
  }).length;

  const receivedOrdersCount = receivedOrders.length;

  const awaitingAdvanceCount = myOrders.filter((order) => {
    const ordSt = String(order.orderStatus || "").toLowerCase();
    const paySt = String(order.paymentStatus || "").toLowerCase();
    return ordSt === "pending advance" || paySt === "pending";
  }).length;

  // Pie Chart Data: Total Active Advertisements vs Total Orders Received
  const pieChartData = [
    {
      id: "active_ads",
      label: "Active Advertisements",
      value: activeAdsCount,
      color: "#4f46e5", // Indigo
    },
    {
      id: "orders_received",
      label: "Orders Received",
      value: receivedOrdersCount,
      color: "#10b981", // Emerald
    },
  ];

  // Bar Chart Data: বিজ্ঞাপন ও রিসিভ করা অর্ডারের ব্রেকডাউন
  const barChartData = [
    {
      id: "active_ads",
      label: "Active Ads",
      value: activeAdsCount,
      color: "#4f46e5",
    },
    {
      id: "pending_ads",
      label: "Pending Ads",
      value: pendingAdsCount,
      color: "#f59e0b",
    },
    {
      id: "orders_received",
      label: "Orders Received",
      value: receivedOrdersCount,
      color: "#10b981",
    },
    {
      id: "awaiting_advance",
      label: "Awaiting Advance",
      value: awaitingAdvanceCount,
      color: "#0ea5e9",
    },
    {
      id: "flagged_other",
      label: "Rejected/Susp.",
      value: rejectedOrSuspendedAdsCount,
      color: "#ef4444",
    },
  ];

  return {
    myListings,
    myOrders,
    receivedOrders,
    activeAdsCount,
    receivedOrdersCount,
    awaitingAdvanceCount,
    underReviewCount: pendingAdsCount,
    pieChartData,
    barChartData,
  };
};