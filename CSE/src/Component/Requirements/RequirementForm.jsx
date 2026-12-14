import React from "react";
import { useTranslation } from "react-i18next";
import { Sparkles } from "lucide-react";
import {
  buildDropdownOptions,
  QUANTITY_OPTIONS,
  BUDGET_OPTIONS,
} from "../../Utils/requirementHelpers";

const RequirementForm = ({
  requirements,
  setRequirements,
  onFindMatches,
  listings = [],
  aiLoading = false,
  
}) => {
  const { t } = useTranslation();
  const { categories, units } = buildDropdownOptions(listings);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRequirements((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFindMatches();
  };

  return (
    <div className="bg-white rounded-lg border border-purple-300/80 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold text-gray-900">
          {t("requirementsPage.form.heading")}
        </h2>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
          <Sparkles className="w-3 h-3 text-purple-600" /> AI Powered
        </span>
      </div>
      

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* 1. Product Type */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1.5">
            {t("requirementsPage.form.productType")}
          </label>
          <select
            name="productType"
            value={requirements.productType}
            onChange={handleChange}
            className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          >
            <option value="">
              {t("requirementsPage.form.selectProductType")}
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {t(`materialForm.categories.${cat}`, { defaultValue: cat })}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Specification (Free-Text Input for AI Semantic Matching) */}
        {/* 2. Specification (Free-Text Input for AI Semantic Matching) */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1.5">
            {t("requirementsPage.form.specification")}
          </label>
          <input
            type="text"
            name="specification"
            value={requirements.specification}
            onChange={handleChange}
            placeholder="e.g. 1st class grade A, 10mm deformed bar, OPC 53 grade..."
            className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
          />
        </div>

        {/* 3. Quantity, Unit & Brand (Text Input) */}
        {/* 3. Quantity, Unit & Brand (Text Input) */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block font-semibold text-gray-700 mb-1.5">
              {t("requirementsPage.form.quantity")}
            </label>
            <select
              name="quantity"
              value={requirements.quantity}
              onChange={handleChange}
              className="w-full px-2.5 py-2.5 bg-white border border-gray-300 rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="">{t("requirementsPage.form.any")}</option>
              {QUANTITY_OPTIONS.map((qty) => (
                <option key={qty} value={qty}>
                  {qty}+
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1.5">
              {t("requirementsPage.form.unit")}
            </label>
            <select
              name="unit"
              value={requirements.unit}
              onChange={handleChange}
              className="w-full px-2.5 py-2.5 bg-white border border-gray-300 rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="">{t("requirementsPage.form.any")}</option>
              {units.map((u) => (
                <option key={u} value={u}>
                  {t(`materialForm.units.${u}`, { defaultValue: u })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1.5">
              {t("requirementsPage.form.brand")}
            </label>
            <input
              type="text"
              name="brand"
              value={requirements.brand}
              onChange={handleChange}
              placeholder="e.g. BSRM, Shah"
              className="w-full px-2.5 py-2.5 bg-white border border-gray-300 rounded text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            />
          </div>
        </div>

        {/* 4. Max Budget & Location (Text Input) */}
        {/* 4. Max Budget & Location (Text Input) */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-gray-700 mb-1.5">
              {t("requirementsPage.form.maxBudget")}
            </label>
            <select
              name="maxBudget"
              value={requirements.maxBudget}
              onChange={handleChange}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            >
              <option value="">{t("requirementsPage.form.noLimit")}</option>
              {BUDGET_OPTIONS.map((budget) => (
                <option key={budget} value={budget}>
                  {t("requirementsPage.form.upToBudget", { budget })}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1.5">
              {t("requirementsPage.form.location")}
            </label>
            <input
              type="text"
              name="location"
              value={requirements.location}
              onChange={handleChange}
              placeholder="e.g. Mirpur, Uttara"
              
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#008ba9]"
            />
          </div>
        </div>

        {/* Submit Button */}
        {/* Submit Button */}
        <div className="flex justify-center pt-2">
          <button
            type="submit"
            disabled={aiLoading}

            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold tracking-wider rounded-full bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#9333ea] hover:from-[#4c1d95] hover:to-[#7e22ce] text-white shadow-md shadow-[#4f5bd5]/25 transition-all cursor-pointer disabled:opacity-60"

          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {aiLoading
                ? "AI Predicting..."
                : t("requirementsPage.form.findMatches")}
            </span>
            
          </button>
        </div>
      </form>
    </div>
  );
};

export default RequirementForm;