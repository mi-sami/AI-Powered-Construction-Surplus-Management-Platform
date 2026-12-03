import React from "react";
import { Package, Calendar, Receipt, ChevronRight } from "lucide-react";
import { normalizeOrderStatus } from "../../Hook/MyOrder/useOrderHistory";

const OrderListCard = ({ order, isSelected, onSelect, isBangla }) => {
  const orderId = order.id || order._id;
  const statusGroup = normalizeOrderStatus(order.status || order.orderStatus);

  const getBadgeInfo = () => {
    if (statusGroup === "completed") {
      return {
        label: isBangla ? "সম্পন্ন (Completed)" : "Completed",
        style: "bg-emerald-100 text-emerald-800 border-emerald-200",
      };
    }
    if (statusGroup === "cancelled") {
      return {
        label: isBangla ? "বাতিল (Cancelled)" : "Cancelled",
        style: "bg-rose-100 text-rose-800 border-rose-200",
      };
    }
    return {
      label: isBangla ? "চলমান (In Progress)" : "In Progress",
      style: "bg-amber-100 text-amber-800 border-amber-200",
    };
  };

  const badge = getBadgeInfo();

  return (
    <div
      onClick={() => onSelect(orderId)}
      className={`p-4 rounded-xl border transition-all cursor-pointer ${
        isSelected
          ? "bg-indigo-50/60 border-[#4f5bd5] shadow-sm ring-1 ring-[#4f5bd5]"
          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-xs"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            {orderId}
          </span>
          <h3 className="text-sm font-bold text-gray-900 line-clamp-1 mt-0.5">
            {order.listingTitle || order.title || "Construction Material Order"}
          </h3>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${badge.style}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mt-3">
        <div className="flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5 text-gray-400" />
          <span>
            {order.quantity || 1} {order.unit || "unit"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 justify-end font-bold text-gray-900">
          <span>৳{Number(order.totalAmount || 0).toLocaleString()}</span>
        </div>
        {(order.dateTime || order.createdAt) && (
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>{order.dateTime || order.createdAt}</span>
          </div>
        )}
        {order.receiptNo && (
          <div className="flex items-center gap-1 text-[11px] text-gray-500 justify-end">
            <Receipt className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span>{order.receiptNo}</span>
          </div>
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] font-semibold text-[#4f5bd5]">
        <span>
          {isBangla ? "বিস্তারিত দেখতে ক্লিক করুন" : "Click to inspect details"}
        </span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </div>
  );
};

export default OrderListCard;