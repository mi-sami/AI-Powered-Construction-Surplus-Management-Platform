import React from "react";
import { useTranslation } from "react-i18next";
import { Lock, CheckCircle2 } from "lucide-react";

const PaymentMethodSelector = ({
  selectedMethod,
  onSelectMethod,
  onConfirmOrder,
  paying,
  gatewayEnabled = false,
}) => {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");

  const methods = [
    {
      id: "bKash",
      name: "bKash",
      subtitle: "Mobile wallet",
      badgeText: "bK",
      badgeBg: "bg-[#e2136e]",
    },
    {
      id: "Nagad",
      name: "Nagad",
      subtitle: "Mobile wallet",
      badgeText: "Ng",
      badgeBg: "bg-[#ed1c24]",
    },
    {
      id: "Rocket",
      name: "Rocket",
      subtitle: "Mobile wallet",
      badgeText: "Rk",
      badgeBg: "bg-[#8c3494]",
    },
    {
      id: "Card",
      name: "Card",
      subtitle: "Debit or credit",
      badgeText: "▭",
      badgeBg: "bg-[#1e232a]",
    },
  ];

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-gray-900">
          {t("advancePayment.paymentMethod", {
            defaultValue: isBangla ? "পেমেন্ট মাধ্যম" : "Payment method",
          })}
        </h2>
        {!gatewayEnabled && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            {isBangla ? "অনলাইন পেমেন্ট শীঘ্রই আসছে" : "Online payment coming soon"}
          </span>
        )}
      </div>

      {/* bKash, Nagad, Rocket, Card Grid (Disabled when gatewayEnabled is false) */}
      <div className="grid grid-cols-2 gap-3">
        {methods.map((method) => {
          const isSelected = gatewayEnabled && selectedMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              disabled={!gatewayEnabled}
              onClick={() => gatewayEnabled && onSelectMethod(method.id)}
              className={`relative flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                !gatewayEnabled
                  ? "bg-gray-50/90 border-gray-200 opacity-55 cursor-not-allowed select-none"
                  : isSelected
                  ? "border-2 border-[#a84300] bg-orange-50/20 cursor-pointer"
                  : "border-gray-200 bg-white hover:border-gray-300 cursor-pointer"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg ${method.badgeBg} text-white font-bold text-sm flex items-center justify-center flex-shrink-0`}
              >
                {method.badgeText}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {method.name}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {!gatewayEnabled
                    ? isBangla
                      ? "এখনো সক্রিয় নয়"
                      : "Unavailable"
                    : method.subtitle}
                </p>
              </div>

              {!gatewayEnabled && (
                <Lock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Option when Payment Gateway is Disabled */}
      {!gatewayEnabled && (
        <div className="mt-3 p-3 rounded-xl border-2 border-[#a84300] bg-amber-50/40 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#a84300] flex-shrink-0" />
          <div>
            <p className="text-xs font-bold text-gray-900">
              {isBangla
                ? "অগ্রিম পেমেন্ট ছাড়াই অর্ডার কনফার্ম করুন"
                : "Confirm Order Without Advance Payment"}
            </p>
            <p className="text-[11px] text-gray-600 mt-0.5">
              {isBangla
                ? "পণ্য বুঝে পাওয়ার পর বিক্রেতাকে সম্পূর্ণ টাকা পরিশোধ করবেন।"
                : "Pay the full due balance directly to the seller upon receiving the product."}
            </p>
          </div>
        </div>
      )}

      {/* Confirm Order Button */}
      <button
        type="button"
        disabled={paying}
        onClick={onConfirmOrder}
        className="mt-5 w-full py-3 px-4 bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:via-[#6d28d9] hover:to-[#7e22ce] text-white disabled:opacity-60 text-sm font-bold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
      >
        {paying
          ? isBangla
            ? "অর্ডার কনফার্ম হচ্ছে..."
            : "Confirming order..."
          : gatewayEnabled
          ? t("advancePayment.payAndConfirm", {
              defaultValue: "Pay advance and confirm order",
            })
          : isBangla
          ? "অর্ডার কনফার্ম করুন (অগ্রিম ছাড়া)"
          : "Confirm order without advance"}
      </button>

      <p className="text-[11px] text-gray-500 mt-3 leading-relaxed">
        {gatewayEnabled
          ? t("advancePayment.footerNote", {
              defaultValue:
                "The order is confirmed when the advance payment succeeds. Unpaid orders expire after 24 hours.",
            })
          : isBangla
          ? "অর্ডার কনফার্ম করার সাথে সাথে বিক্রেতার কাছে নোটিফিকেশন চলে যাবে এবং আপনি রিসিপ্ট পাবেন।"
          : "Your order will be confirmed immediately without advance payment, and a receipt will be generated."}
      </p>
    </div>
  );
};

export default PaymentMethodSelector;