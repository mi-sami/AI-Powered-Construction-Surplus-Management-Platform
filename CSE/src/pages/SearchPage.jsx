import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SearchBar from "../Component/Search/SearchBar";
import FilterSidebar from "../Component/Search/FilterSidebar";
import ProductGridSection from "../Component/Search/ProductGridSection";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const ITEMS_PER_PAGE = 20;

const initialFilterState = {
  category: "All",
  brand: "",
  minPrice: "",
  maxPrice: "",
  condition: "Any",
  location: "",
  neededBy: "",
};

const SearchPage = () => {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState(initialFilterState);
  const [appliedFilters, setAppliedFilters] = useState(initialFilterState);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // ৩৫০ms Debounce যাতে টাইপ করার সময় প্রতি অক্ষরে API কল না হয়
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // সার্ভার থেকে ২০টি করে পেজিনেটেড ও ফিল্টার করা প্রোডাক্ট ফেচ করা
  useEffect(() => {
    const controller = new AbortController();

    const fetchPaginatedProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(ITEMS_PER_PAGE),
          status: "available",
          search: debouncedSearch,
          category: appliedFilters.category,
          brand: appliedFilters.brand,
          minPrice: appliedFilters.minPrice,
          maxPrice: appliedFilters.maxPrice,
          condition: appliedFilters.condition,
          location: appliedFilters.location,
          neededBy: appliedFilters.neededBy,
        });

        const res = await fetch(`${API_BASE}/listings?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();

        setProducts(Array.isArray(data.items) ? data.items : []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch paginated listings:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPaginatedProducts();
    return () => controller.abort();
  }, [page, debouncedSearch, appliedFilters]);

  const handleApplyFilters = () => {
    setPage(1);
    setDebouncedSearch(searchQuery);
    setAppliedFilters(filters);
  };

  const handleResetFilters = () => {
    setFilters(initialFilterState);
    setAppliedFilters(initialFilterState);
    setSearchQuery("");
    setDebouncedSearch("");
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("searchPage.heading")}
          </h1>
          {!loading && (
            <span className="text-xs font-semibold text-purple-800 bg-white px-3 py-1.5 rounded-full border border-purple-600">
              {isBangla
                ? `মোট ${totalCount}টি পণ্যের মধ্যে ${products.length}টি দেখানো হচ্ছে`
                : `Showing ${products.length} of ${totalCount} products`}
            </span>
          )}
        </div>

        {/* Top Search Component */}
        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearch={handleApplyFilters}
        />

        {/* Main Content */}
        <div className="gap-5 items-start mt-4">
          <div className="shrink-0">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              onApplyFilters={handleApplyFilters}
              onResetFilters={handleResetFilters}
            />
          </div>

          <div className="flex-1 w-full min-w-0">
            <ProductGridSection products={products} loading={loading} />

            {/* Pagination Controls */}
            {!loading && totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => handlePageChange(page - 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {isBangla ? "পূর্ববর্তী" : "Previous"}
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - page) <= 1
                  )
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) {
                      acc.push("ellipsis-" + p);
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item) =>
                    typeof item === "string" ? (
                      <span
                        key={item}
                        className="px-2 text-xs font-semibold text-gray-400"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handlePageChange(item)}
                        className={`w-9 h-9 text-xs font-bold rounded-lg border transition cursor-pointer ${
                          page === item
                            ? "bg-gradient-to-r from-[#4f5bd5] via-[#6366f1] to-[#7c3aed] text-white border-transparent shadow-sm"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {isBangla ? "পরবর্তী" : "Next"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;