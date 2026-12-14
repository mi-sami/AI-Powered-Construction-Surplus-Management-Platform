import React from "react";
import { useTranslation } from "react-i18next";

const MaterialPhotoUpload = ({
  onImageSelect,
  previewUrl, // আগের সিঙ্গেল স্ট্রিং বা নতুন অ্যারে—দুটোই সাপোর্ট করবে
  maxImages = 5, // সর্বোচ্চ কয়টি ছবি নেওয়া যাবে
}) => {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.language?.startsWith("bn");

  // previewUrl স্ট্রিং হোক বা অ্যারে, সেটিকে অ্যারে হিসেবে নরমালাইজ করা
  const images = Array.isArray(previewUrl)
    ? previewUrl
    : previewUrl
    ? [previewUrl]
    : [];

  // একটি ছবিকে রিসাইজ ও কম্প্রেস করে Promise রিটার্ন করার ফাংশন
  const compressSingleImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800; // সর্বোচ্চ প্রস্থ 800px
          const scaleSize = MAX_WIDTH / img.width;

          canvas.width = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
          canvas.height =
            img.width > MAX_WIDTH ? img.height * scaleSize : img.height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          // JPEG ফরম্যাটে 70% কোয়ালিটিতে কম্প্রেস
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
          resolve(compressedBase64);
        };
      };
    });
  };

  // একাধিক ফাইল প্রসেস করে আগের ছবির সাথে যুক্ত করা
  const processFiles = async (fileList) => {
    const validFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (!validFiles.length) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      alert(
        isBangla
          ? `সর্বোচ্চ ${maxImages}টি ছবি আপলোড করা যাবে।`
          : `You can upload a maximum of ${maxImages} images.`
      );
      return;
    }

    const filesToProcess = validFiles.slice(0, remainingSlots);
    const compressedList = await Promise.all(
      filesToProcess.map((file) => compressSingleImage(file))
    );

    const updatedImages = [...images, ...compressedList];
    if (onImageSelect) {
      onImageSelect(updatedImages);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files?.length) {
      processFiles(e.target.files);
      e.target.value = ""; // একই ফাইল পুনরায় সিলেক্ট করার সুযোগ রাখার জন্য
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    const updatedImages = images.filter((_, idx) => idx !== indexToRemove);
    if (onImageSelect) {
      onImageSelect(updatedImages);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200/80 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-gray-900">
          {t("materialForm.photoTitle")}
        </h3>
        <span className="text-xs text-gray-500 font-medium">
          {images.length} / {maxImages}
        </span>
      </div>

      {/* Dropzone / Multi-Image Preview Box */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="w-full min-h-64 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50/50 p-4 flex flex-col items-center justify-center overflow-hidden relative"
      >
        {images.length > 0 ? (
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((imgSrc, index) => (
              <div
                key={index}
                className="relative group h-32 rounded-md border border-gray-200 bg-white overflow-hidden"
              >
                <img
                  src={imgSrc}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded">
                    {isBangla ? "কভার" : "Cover"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  title={isBangla ? "ছবি মুছুন" : "Remove image"}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center opacity-90 hover:opacity-100 shadow cursor-pointer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-4">
            <p className="text-xs text-gray-500 font-medium">
              {t("materialForm.dropzoneText")}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              {t("materialForm.photoFormat")} (Max {maxImages})
            </p>
          </div>
        )}
      </div>

      {/* Choose Photos Button */}
      <div className="mt-4 flex items-center gap-3">
        <label
          className={`inline-block px-4 py-2 bg-white border border-gray-300 text-gray-800 text-xs font-semibold rounded shadow-sm transition-colors ${
            images.length >= maxImages
              ? "opacity-50 cursor-not-allowed"
              : "hover:bg-gray-50 cursor-pointer"
          }`}
        >
          {t("materialForm.choosePhoto")}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={images.length >= maxImages}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        {images.length > 0 && (
          <span className="text-[11px] text-gray-500">
            {isBangla
              ? "আরও ছবি ড্র্যাগ করে বা বাটনে ক্লিক করে যোগ করতে পারবেন"
              : "You can add more photos by dragging or clicking the button"}
          </span>
        )}
      </div>
    </div>
  );
};

export default MaterialPhotoUpload;