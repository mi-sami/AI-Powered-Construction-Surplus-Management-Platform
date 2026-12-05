import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import useAuthInfo from "../Hook/useAuthInfo";
import { fetchListings } from "../Feature/listingSlice";
import { handleApiAction } from "../Utils/ApiHandler";
import PaymentSummaryCard from "../Component/AdvancePayment/PaymentSummaryCard";
import PaymentMethodSelector from "../Component/AdvancePayment/PaymentMethodSelector";

// ভবিষ্যতে bKash/Nagad/SSLCommerz API নিলে শুধু এটি true করে দেবেন
export const IS_PAYMENT_GATEWAY_ENABLED = false;

const AdvancePaymentPage = () => {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuthInfo();

  const { items: reduxListings } = useSelector((state) => state.listings);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState(
    IS_PAYMENT_GATEWAY_ENABLED ? "bKash" : "Cash on Delivery"
  );
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const loadListing = async () => {
      if (reduxListings.length > 0) {
        const foundInRedux = reduxListings.find(
          (item) =>
            String(item.id) === String(id) || String(item._id) === String(id)
        );
        if (foundInRedux) {
          setProduct(foundInRedux);
          setLoading(false);
          return;
        }
      }

      try {
        const allListings = await handleApiAction({
          action: "GET",
          target: "listings",
        });

        if (Array.isArray(allListings)) {
          const matched = allListings.find(
            (item) =>
              String(item.id) === String(id) || String(item._id) === String(id)
          );
          if (matched) {
            setProduct(matched);
          }
        }
        dispatch(fetchListings());
      } catch (error) {
        console.error("Error loading advance payment page:", error);
      } finally {
        setLoading(false);
      }
    };

    loadListing();
  }, [id, reduxListings, dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f6f2] p-12 text-center text-sm text-gray-500">
        {t("advancePayment.loading")}
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f7f6f2] p-12 text-center">
        <p className="text-sm text-gray-600 mb-4">
          {t("advancePayment.notFound")}
        </p>
        <button
          type="button"
          onClick={() => navigate("/search")}
          className="px-4 py-2 bg-[#008ba9] text-white text-xs font-semibold rounded cursor-pointer"
        >
          {t("advancePayment.backToSearch")}
        </button>
      </div>
    );
  }

  const productId = product.id || product._id;

  // মূল্য হিসাব: গেটওয়ে বন্ধ থাকলে এখন অগ্রিম ০ টাকা ধরা হবে
  const totalAmount =
    Number(product.totalPrice) ||
    Number(product.quantity || 1) * Number(product.pricePerUnit || 0);

  const currentAdvance = IS_PAYMENT_GATEWAY_ENABLED
    ? Number(product.advanceAmount || 0)
    : 0;
  const dueBalance = Math.max(0, totalAmount - currentAdvance);

  const handleConfirmOrder = async () => {
    setPaying(true);
    try {
      const now = new Date();
      const orderId = `ORD-${Date.now()}`;
      const receiptNo = `REC-${Math.floor(100000 + Math.random() * 900000)}`;
      const transactionId = IS_PAYMENT_GATEWAY_ENABLED
        ? `TXN-${Date.now().toString().slice(-8)}`
        : "N/A (No Advance)";
      const formattedDateTime = now.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      const newOrder = {
        id: orderId,
        receiptNo,
        transactionId,
        dateTime: formattedDateTime,
        listingId: productId,
        listingTitle: product.title,
        quantity: Number(product.quantity || 1),
        unit: product.unit || "unit",
        unitPrice: Number(product.pricePerUnit || 0),
        buyerId: user?.id || user?._id || "buyer_1",
        buyerName: user?.name || "Buyer",
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        totalAmount,
        advancePaid: currentAdvance,
        dueBalance,
        paymentMethod: IS_PAYMENT_GATEWAY_ENABLED
          ? selectedMethod
          : "Pay on Delivery (No Advance)",
        orderStatus: "confirmed",
        status: "confirmed",
        createdAt: now.toISOString().split("T")[0],
      };

      // ১. অর্ডার সেভ করা
      await handleApiAction({
        action: "ADD",
        target: "orders",
        payload: newOrder,
      });

      // ২. সেলারের কাছে Order Confirm নোটিফিকেশন পাঠানো
      await handleApiAction({
        action: "ADD",
        target: "notifications",
        payload: {
          id: `notif_${Date.now()}`,
          userId: product.sellerId,
          type: "ORDER_CONFIRMED",
          orderId: orderId,
          receiptNo: receiptNo,
          listingId: productId,
          title: t("advancePayment.notifTitle", {
            defaultValue: isBangla ? "নতুন অর্ডার কনফার্ম হয়েছে" : "New Order Confirmed",
          }),
          message: t("advancePayment.notifMessage", {
            buyerName: user?.name || "A buyer",
            title: product.title,
            amount: currentAdvance.toLocaleString(),
          }),
          isRead: false,
          createdAt: now.toISOString(),
        },
      });

      // ৩. বায়ারকে সরাসরি Payment Receipt পেজে নিয়ে যাওয়া
      navigate(`/receipt/${orderId}`);
    } catch (error) {
      console.error("Order confirmation error:", error);
      alert(t("advancePayment.orderFailed"));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 py-10 px-4 sm:px-6 flex justify-center items-start">
      <div className="w-full max-w-md bg-white rounded-xl border border-gray-200/90 p-6 sm:p-7 shadow-sm">
        <button
          type="button"
          onClick={() => navigate(`/product/${productId}`)}
          className="text-xs font-semibold text-[#008ba9] hover:underline mb-4 inline-block cursor-pointer"
        >
          {t("advancePayment.backToDetails")}
        </button>

        <h1 className="text-xl font-bold text-gray-900 mb-5">
          {IS_PAYMENT_GATEWAY_ENABLED
            ? t("advancePayment.title")
            : isBangla
            ? "অর্ডার কনফার্মেশন"
            : "Order Confirmation"}
        </h1>

        <PaymentSummaryCard
          totalAmount={totalAmount}
          currentAdvance={currentAdvance}
          dueBalance={dueBalance}
          isReducedBySeller={false}
        />

        {/* Payment Method & Confirmation */}
        <PaymentMethodSelector
          selectedMethod={selectedMethod}
          onSelectMethod={setSelectedMethod}
          onConfirmOrder={handleConfirmOrder}
          paying={paying}
          gatewayEnabled={IS_PAYMENT_GATEWAY_ENABLED}
        />
      </div>
    </div>
  );
};

export default AdvancePaymentPage;