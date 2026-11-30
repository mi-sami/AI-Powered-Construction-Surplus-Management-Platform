import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Sparkles } from "lucide-react";
import { fetchListings } from "../Feature/listingSlice";
import RequirementForm from "../Component/Requirements/RequirementForm";
import MatchCard from "../Component/Requirements/MatchCard";

const initialRequirements = {
  productType: "",
  specification: "",
  quantity: "",
  unit: "",
  brand: "",
  maxBudget: "",
  location: "",
};

const RequirementsPage = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { items: allListings, loading } = useSelector((state) => state.listings);

  const [requirements, setRequirements] = useState(initialRequirements);
  const [rankedMatches, setRankedMatches] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [searchedType, setSearchedType] = useState("");

  useEffect(() => {
    dispatch(fetchListings());
  }, [dispatch]);

  const computeRuleBasedMatches = (reqData, sourceListings) => {
    const available = sourceListings.filter((item) => {
      if (
        item.isHiddenBySuspension ||
        (item.status || "available").toLowerCase() !== "available"
      ) {
        return false;
      }
      if (
        reqData.productType &&
        item.category?.toLowerCase() !== reqData.productType.toLowerCase()
      ) {
        return false;
      }
      return true;
    });

    return available
      .map((item) => {
        let matchedCriteriaCount = 0;
        const totalCriteria = 6;

        const isProductTypeMatch =
          !reqData.productType ||
          item.category?.toLowerCase() === reqData.productType.toLowerCase();
        if (isProductTypeMatch) matchedCriteriaCount += 1;

        const specQuery = reqData.specification.trim().toLowerCase();
        const isSpecMatch =
          !specQuery ||
          item.description?.toLowerCase().includes(specQuery) ||
          item.title?.toLowerCase().includes(specQuery) ||
          item.condition?.toLowerCase().includes(specQuery);
        if (isSpecMatch) matchedCriteriaCount += 1;

        const reqQty = Number(reqData.quantity) || 0;
        const isUnitMatch =
          !reqData.unit ||
          item.unit?.toLowerCase() === reqData.unit.toLowerCase();
        const isQuantityMatch =
          (!reqData.quantity || Number(item.quantity) >= reqQty) && isUnitMatch;
        if (isQuantityMatch) matchedCriteriaCount += 1;

        const brandQuery = reqData.brand.trim().toLowerCase();
        const isBrandMatch =
          !brandQuery || item.brand?.toLowerCase().includes(brandQuery);
        if (isBrandMatch) matchedCriteriaCount += 1;

        const maxPrice = Number(reqData.maxBudget);
        const isPriceMatch =
          !reqData.maxBudget || Number(item.pricePerUnit) <= maxPrice;
        if (isPriceMatch) matchedCriteriaCount += 1;

        const locQuery = reqData.location.trim().toLowerCase();
        const isLocationMatch =
          !locQuery || item.location?.toLowerCase().includes(locQuery);
        if (isLocationMatch) matchedCriteriaCount += 1;

        const matchPercentage =
          matchedCriteriaCount === totalCriteria
            ? 100
            : Math.round(
                100 -
                  (totalCriteria - matchedCriteriaCount) * (100 / totalCriteria)
              );

        return {
          ...item,
          matchPercentage,
          aiReason: "",
          breakdown: {
            productType: isProductTypeMatch,
            specification: isSpecMatch,
            quantity: isQuantityMatch,
            brand: isBrandMatch,
            price: isPriceMatch,
            location: isLocationMatch,
          },
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  };

  useEffect(() => {
    if (allListings.length > 0 && rankedMatches.length === 0) {
      setRankedMatches(computeRuleBasedMatches(initialRequirements, allListings));
    }
  }, [allListings]);

  const handleFindMatches = async () => {
    setSearchedType(requirements.productType);
    const baseMatches = computeRuleBasedMatches(requirements, allListings);
    setRankedMatches(baseMatches);

    if (baseMatches.length === 0) return;

    setAiLoading(true);
    try {
      const apiBase =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

      const response = await fetch(`${apiBase}/api/ai/recommend-matches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirements,
          listings: baseMatches,
        }),
      });

      const data = await response.json();

      if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        const aiMap = new Map(
          data.recommendations.map((rec) => [String(rec.id), rec])
        );

        const aiRanked = baseMatches
          .map((item) => {
            const aiRec = aiMap.get(String(item.id || item._id));
            if (!aiRec) return item;
            return {
              ...item,
              matchPercentage: Math.min(
                100,
                Math.max(0, Math.round(Number(aiRec.aiScore) || item.matchPercentage))
              ),
              aiReason: aiRec.aiReason || "",
            };
          })
          .sort((a, b) => b.matchPercentage - a.matchPercentage);

        setRankedMatches(aiRanked);
      }
    } catch (err) {
      console.warn("AI service unreachable, showing rule-based matches:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const translatedProductType = searchedType
    ? t(`materialForm.categories.${searchedType}`, {
        defaultValue: searchedType,
      })
    : "";

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("requirementsPage.title")}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            {t("requirementsPage.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <RequirementForm
              requirements={requirements}
              setRequirements={setRequirements}
              onFindMatches={handleFindMatches}
              listings={allListings}
              aiLoading={aiLoading}
            />
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
              <h2 className="text-base font-bold text-gray-900">
                {searchedType
                  ? t("requirementsPage.matchesFor", {
                      type: translatedProductType,
                    })
                  : t("requirementsPage.matchesTitle")}
              </h2>

              {aiLoading && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" /> Zhipu AI ranking best
                  matches...
                </span>
              )}
            </div>

            {loading ? (
              <div className="bg-white rounded-lg border border-gray-200 p-10 text-center text-xs text-gray-500">
                {t("requirementsPage.findingMatches")}
              </div>
            ) : rankedMatches.length > 0 ? (
              <div className="space-y-5 max-h-[750px] overflow-y-auto pr-1">
                {rankedMatches.map((item, idx) => (
                  <MatchCard
                    key={item.id || item._id}
                    item={item}
                    isTopPick={idx === 0 && Boolean(item.aiReason)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 p-10 text-center text-xs text-gray-500">
                {searchedType
                  ? t("requirementsPage.noMatchesForType", {
                      type: translatedProductType,
                    })
                  : t("requirementsPage.noMatchesRightNow")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequirementsPage;