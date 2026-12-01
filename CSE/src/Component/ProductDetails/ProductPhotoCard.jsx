import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Download,
  X,
} from "lucide-react";

const ProductPhotoCard = ({ image, images, title }) => {
  const { t } = useTranslation();

  const photoList =
    Array.isArray(images) && images.length > 0
      ? images
      : Array.isArray(image) && image.length > 0
      ? image
      : image
      ? [image]
      : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
  }, [image, images]);

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? photoList.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === photoList.length - 1 ? 0 : prev + 1));
  };

  // ফুলস্ক্রিন মোডে কীবোর্ড (Esc, Left, Right) সাপোর্ট
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
      if (e.key === "ArrowLeft" && photoList.length > 1) handlePrev();
      if (e.key === "ArrowRight" && photoList.length > 1) handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, photoList.length]);

  // Base64 এবং External URL—উভয় ধরনের ছবি ডাউনলোড করার ফাংশন
  const handleDownload = async (e) => {
    if (e) e.stopPropagation();
    const currentSrc = photoList[currentIndex];
    if (!currentSrc) return;

    const safeTitle = (title || "material-photo")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    const fileName = `${safeTitle}-${currentIndex + 1}.jpg`;

    try {
      if (currentSrc.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = currentSrc;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const response = await fetch(currentSrc);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }
    } catch {
      window.open(currentSrc, "_blank");
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200/80 p-6 shadow-sm h-full flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-900">
            {t("productDetails.photo.heading")}
          </h2>
          {photoList.length > 1 && (
            <span className="text-xs font-medium text-gray-500">
              {currentIndex + 1} / {photoList.length}
            </span>
          )}
        </div>

        {/* Main Image Viewer */}
        <div
          onClick={() => photoList.length > 0 && setIsFullscreen(true)}
          className={`relative w-full flex-1 min-h-[300px] bg-[#f4f3ef] rounded border border-gray-100 flex items-center justify-center overflow-hidden group ${
            photoList.length > 0 ? "cursor-zoom-in" : ""
          }`}
        >
          {photoList.length > 0 ? (
            <>
              <img
                src={photoList[currentIndex]}
                alt={`${title || t("productDetails.photo.heading")} - ${
                  currentIndex + 1
                }`}
                className="w-full h-full object-contain max-h-[340px] transition-all duration-200"
              />

              {/* Top-Right Action Buttons (Download & Fullscreen) */}
              <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  title="Download photo"
                  aria-label="Download photo"
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 border border-gray-200 shadow-md flex items-center justify-center transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFullscreen(true);
                  }}
                  title="View full screen"
                  aria-label="View full screen"
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 border border-gray-200 shadow-md flex items-center justify-center transition-all cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Left & Right Navigation Buttons */}
              {photoList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous photo"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 border border-gray-200 shadow-md flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next photo"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 border border-gray-200 shadow-md flex items-center justify-center transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </>
          ) : (
            <span className="text-xs text-gray-400 font-medium">
              {t("productDetails.photo.noPhoto")}
            </span>
          )}
        </div>

        {/* Bottom Thumbnails */}
        {photoList.length > 1 && (
          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            {photoList.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-14 h-14 rounded border-2 overflow-hidden flex-shrink-0 transition-all cursor-pointer ${
                  currentIndex === idx
                    ? "border-gray-900 opacity-100"
                    : "border-transparent opacity-60 hover:opacity-90"
                }`}
              >
                <img
                  src={src}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && photoList.length > 0 && (
        <div
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          {/* Top Bar: Counter, Download & Close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 right-4 left-4 flex items-center justify-between text-white"
          >
            <span className="text-sm font-medium bg-white/10 px-3 py-1.5 rounded-full">
              {currentIndex + 1} / {photoList.length}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close fullscreen"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Fullscreen Image */}
          <img
            onClick={(e) => e.stopPropagation()}
            src={photoList[currentIndex]}
            alt={`${title || "Full view"} - ${currentIndex + 1}`}
            className="max-w-[92vw] max-h-[85vh] object-contain rounded select-none"
          />

          {/* Fullscreen Prev / Next Buttons */}
          {photoList.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default ProductPhotoCard;