import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  User,
  Package,
  CreditCard,
  Loader2,
  ShieldAlert,
  Receipt,
  CheckCheck,
  Send,
} from "lucide-react";
import { normalizeOrderStatus } from "../../Hook/MyOrder/useOrderHistory";

const OrderDetailsPanel = ({
  order,
  mode = "buyer",
  actionLoadingId,
  onCancelOrder,
  onRequestCompletion,
  onRespondCompletion,
  isBangla,
}) => {
  const navigate = useNavigate();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const orderId = order?.id || order?._id;

  useEffect(() => {
    setShowCancelConfirm(false);
    setCancelReason("");
    setFeedbackMsg("");
  }, [orderId]);

  if (!order) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-500 shadow-sm">
        <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-sm font-semibold">
          {isBangla
            ? "বিস্তারিত দেখতে বামপাশ থেকে একটি অর্ডার নির্বাচন করুন"
            : "Select an order from the left to view full details"}
        </p>
      </div>
    );
  }

  const rawStatus = String(order.status || order.orderStatus || "").toLowerCase();
  const statusGroup = normalizeOrderStatus(rawStatus);
  const isInProgress = statusGroup === "in_progress";
  const isCompletionRequested =
    Boolean(order.completionRequested) || rawStatus === "completion_requested";
  const isBusy = String(actionLoadingId) === String(orderId);

  const totalAmount = Number(order.totalAmount || 0);
  const advancePaid = Number(order.advancePaid || 0);
  const dueBalance =
  statusGroup === "completed"
    ? 0
    : Number(order.dueBalance ?? Math.max(0, totalAmount - advancePaid));

  const confirmCancellation = async () => {
    const ok = await onCancelOrder(orderId, cancelReason);
    if (ok) {
      setShowCancelConfirm(false);
      setFeedbackMsg(
        isBangla
          ? "অর্ডারটি বাতিল করা হয়েছে এবং প্রোডাক্টটি পুনরায় লিস্টিংয়ে যুক্ত হয়েছে।"
          : "Order cancelled and product is back to active listings."
      );
    }
  };

  const triggerSellerCompletion = async () => {
    const ok = await onRequestCompletion(order);
    if (ok) {
      setFeedbackMsg(
        isBangla
          ? "ক্রেতার কাছে অর্ডার কমপ্লিট কনফার্মেশনের নোটিফিকেশন পাঠানো হয়েছে।"
          : "Completion confirmation request sent to the buyer."
      );
    }
  };

  const triggerBuyerResponse = async (agree) => {
    const ok = await onRespondCompletion(orderId, agree);
    if (ok) {
      setFeedbackMsg(
        agree
          ? isBangla
            ? "অর্ডারটি সফলভাবে Completed হিসেবে চিহ্নিত হয়েছে!"
            : "Order is now marked as Completed on both profiles!"
          : isBangla
          ? "রিকোয়েস্টটি স্থগিত রাখা হয়েছে।"
          : "Completion request declined; order remains In Progress."
      );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm sticky top-24">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4 mb-5">
        <div>
          <span className="text-xs font-bold text-[#4f5bd5] uppercase tracking-wider">
            Order ID: {orderId}
          </span>
          <h2 className="text-xl font-bold text-gray-900 mt-1">
            {order.listingTitle || order.title || "Surplus Material Order"}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {isBangla ? "অর্ডারের সময়:" : "Placed on:"}{" "}
            {order.dateTime || order.createdAt || "N/A"}
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border bg-gray-50">
          {statusGroup === "completed" && (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-700">
                {isBangla ? "সম্পন্ন (Completed)" : "Completed"}
              </span>
            </>
          )}
          {statusGroup === "cancelled" && (
            <>
              <XCircle className="w-4 h-4 text-rose-600" />
              <span className="text-rose-700">
                {isBangla ? "বাতিলকৃত (Cancelled)" : "Cancelled"}
              </span>
            </>
          )}
          {statusGroup === "in_progress" && (
            <>
              <Clock className="w-4 h-4 text-amber-600" />
              <span className="text-amber-700">
                {isCompletionRequested
                  ? isBangla
                    ? "ক্রেতার সম্মতির অপেক্ষায়"
                    : "Awaiting Buyer Approval"
                  : isBangla
                  ? "চলমান (In Progress)"
                  : "In Progress"}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 text-xs">
        <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100 space-y-2">
          <p className="font-bold text-gray-800 uppercase tracking-wider text-[11px]">
            {isBangla ? "সামগ্রীর তথ্য" : "Material Summary"}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">
              {isBangla ? "পরিমাণ:" : "Quantity:"}
            </span>{" "}
            {order.quantity || 1} {order.unit || "unit"}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">
              {isBangla ? "একক মূল্য:" : "Unit Price:"}
            </span>{" "}
            ৳{Number(order.unitPrice || order.pricePerUnit || 0).toLocaleString()}
          </p>
          <p className="text-gray-700 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>
              <span className="font-semibold">
                {mode === "seller"
                  ? isBangla
                    ? "ক্রেতা:"
                    : "Buyer:"
                  : isBangla
                  ? "বিক্রেতা:"
                  : "Seller:"}
              </span>{" "}
              {mode === "seller"
                ? order.buyerName || "Verified Buyer"
                : order.sellerName || "Verified Seller"}
            </span>
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-gray-50 border border-gray-100 space-y-2">
          <p className="font-bold text-gray-800 uppercase tracking-wider text-[11px]">
            {isBangla ? "রিসিপ্ট ও ট্রানজ্যাকশন" : "Receipt & Transaction"}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">
              {isBangla ? "রিসিপ্ট নং:" : "Receipt No:"}
            </span>{" "}
            {order.receiptNo || "N/A"}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">
              {isBangla ? "ট্রানজ্যাকশন ID:" : "Transaction ID:"}
            </span>{" "}
            {order.transactionId || "N/A"}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">
              {isBangla ? "পেমেন্ট মাধ্যম:" : "Payment Method:"}
            </span>{" "}
            {order.paymentMethod || "N/A"}
          </p>
        </div>
      </div>

      {/* Payment Breakdown */}
      <div className="rounded-lg border border-gray-200 p-4 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-[#4f5bd5]" />
            {isBangla ? "পেমেন্ট বিবরণী" : "Payment Breakdown"}
          </h3>
          <button
            type="button"
            onClick={() => navigate(`/receipt/${orderId}`)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#008ba9] hover:underline cursor-pointer"
          >
            <Receipt className="w-3.5 h-3.5" />
            {isBangla ? "রিসিপ্ট দেখুন" : "View Receipt"}
          </button>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>{isBangla ? "মোট বিল:" : "Total Order Amount:"}</span>
            <span className="font-semibold text-gray-900">
              ৳{totalAmount.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>{isBangla ? "অগ্রিম পরিশোধিত:" : "Advance Paid:"}</span>
            <span className="font-semibold text-emerald-700">
              ৳{advancePaid.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-gray-800 pt-2 border-t border-gray-100 font-bold text-sm">
            <span>{isBangla ? "বাকি টাকা:" : "Remaining Due:"}</span>
            <span>৳{dueBalance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* ================= SELLER VIEW: MARK AS COMPLETED ================= */}
      {mode === "seller" && isInProgress && (
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
          <p className="text-xs font-bold text-indigo-950">
            {isBangla
              ? "ডেলিভারি সম্পন্ন হয়েছে?"
              : "Delivered the product to buyer?"}
          </p>
          <p className="text-xs text-indigo-800 mt-1 leading-relaxed">
            {isCompletionRequested
              ? isBangla
                ? "আপনি ইতিমধ্যে ক্রেতার কাছে অর্ডার কমপ্লিট করার রিকোয়েস্ট পাঠিয়েছেন। ক্রেতা অ্যাগ্রি করলেই অর্ডারটি Completed হয়ে যাবে।"
                : "You have already sent a completion confirmation request. Once the buyer agrees, the order will be marked as Completed."
              : isBangla
              ? "ক্রেতা পণ্য বুঝে পেলে নিচের বাটনে ক্লিক করুন। ক্রেতার কাছে কনফার্মেশন নোটিফিকেশন যাবে এবং ক্রেতা অ্যাগ্রি করলে অর্ডারটি Completed হয়ে যাবে।"
              : "Click below once the buyer receives the product. A confirmation notification will be sent to the buyer, and once they agree, the order becomes Completed."}
          </p>

          <button
            type="button"
            disabled={isBusy || isCompletionRequested}
            onClick={triggerSellerCompletion}
            className="mt-3.5 w-full py-2.5 px-4 bg-gradient-to-r from-[#4f5bd5] via-[#6366f1] to-[#7c3aed] hover:opacity-95 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isCompletionRequested ? (
              <CheckCheck className="w-4 h-4" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {isCompletionRequested
              ? isBangla
                ? "ক্রেতার সম্মতির জন্য পাঠানো হয়েছে"
                : "Completion Request Sent"
              : isBangla
              ? "অর্ডার সম্পন্ন হয়েছে জানান (Completed)"
              : "Mark Order as Completed"}
          </button>
        </div>
      )}

      {/* ================= BUYER VIEW: AGREE SELLER COMPLETION REQUEST ================= */}
      {mode === "buyer" && isInProgress && isCompletionRequested && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 mb-4">
          <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
            <CheckCheck className="w-4 h-4 text-emerald-600" />
            {isBangla
              ? "বিক্রেতা জানিয়েছেন অর্ডারটি সম্পন্ন হয়েছে"
              : "Seller marked this order as Completed"}
          </p>
          <p className="text-xs text-emerald-800 mt-1">
            {isBangla
              ? "আপনি কি পণ্যটি সঠিকভাবে বুঝে পেয়েছেন এবং অর্ডারটি Completed করতে সম্মত?"
              : "Have you received the product and agree to mark this order as Completed?"}
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => triggerBuyerResponse(true)}
              className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isBangla ? "হ্যাঁ, সম্মত (Completed)" : "Yes, I Agree (Complete)"}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => triggerBuyerResponse(false)}
              className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              {isBangla ? "এখনো পাইনি" : "Not Yet"}
            </button>
          </div>
        </div>
      )}

      {/* ================= BUYER VIEW: CANCEL IN-PROGRESS ORDER ================= */}
      {mode === "buyer" && isInProgress && !isCompletionRequested && (
  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <p className="font-bold">
                {isBangla
                  ? "অর্ডার বাতিলকরণ নির্দেশনা (গুরুত্বপূর্ণ):"
                  : "Order Cancellation Policy (Important):"}
              </p>
              <p className="mt-1 leading-relaxed">
                {isBangla
                  ? "আপনি চলমান (In-Progress) অবস্থায় অর্ডারটি বাতিল করতে পারবেন। তবে অর্ডার বাতিল করলে পরিশোধিত অগ্রিম টাকা (Advance Payment) কোনোভাবেই ফেরতযোগ্য (Non-Refundable) হবে না।"
                  : "You may cancel this order while it is In Progress. Please note that if you cancel the order, your paid advance amount will NOT be refunded (strictly non-refundable)."}
              </p>
            </div>
          </div>

          {!showCancelConfirm ? (
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              className="mt-4 w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
            >
              {isBangla ? "অর্ডার বাতিল করুন (Cancel Order)" : "Cancel This Order"}
            </button>
          ) : (
            <div className="mt-4 pt-3 border-t border-amber-200/80 space-y-3">
              <label className="block text-xs font-semibold text-gray-800">
                {isBangla
                  ? "বাতিল করার কারণ লিখুন (ঐচ্ছিক):"
                  : "Reason for cancellation (Optional):"}
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder={
                  isBangla
                    ? "যেমন: প্রজেক্টের চাহিদা পরিবর্তন হয়েছে..."
                    : "e.g., Project requirement changed..."
                }
                className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={confirmCancellation}
                  className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isBangla
                    ? "হ্যাঁ, অগ্রিম ফেরত ছাড়াই বাতিল করুন"
                    : "Confirm Cancel (No Advance Refund)"}
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setShowCancelConfirm(false)}
                  className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-semibold rounded-md hover:bg-gray-50 cursor-pointer"
                >
                  {isBangla ? "ফিরে যান" : "Keep Order"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cancelled Notice */}
      {statusGroup === "cancelled" && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              {isBangla ? "এই অর্ডারটি বাতিল করা হয়েছে" : "This order was cancelled"}
            </p>
            {order.cancellationReason && (
              <p className="mt-0.5">
                {isBangla ? "কারণ:" : "Reason:"} {order.cancellationReason}
              </p>
            )}
            <p className="mt-1 text-[11px] text-rose-700 font-medium">
              {isBangla
                ? "নীতিমালা অনুযায়ী অগ্রিম টাকা ফেরতযোগ্য নয়।"
                : "As per policy, advance payment was non-refundable."}
            </p>
          </div>
        </div>
      )}

      {feedbackMsg && (
        <div className="mt-3 p-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
          {feedbackMsg}
        </div>
      )}
    </div>
  );
};

export default OrderDetailsPanel;