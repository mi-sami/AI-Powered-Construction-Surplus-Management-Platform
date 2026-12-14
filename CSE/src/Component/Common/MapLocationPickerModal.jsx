import React, { useEffect, useRef, useState } from "react";
import {
  FaMapMarkerAlt,
  FaSearch,
  FaTimes,
  FaCheck,
  FaCrosshairs,
} from "react-icons/fa";

const DEFAULT_COORDS = { lat: 23.8103, lng: 90.4125 }; // Dhaka

const extractShortLocation = (fullAddress) => {
  if (!fullAddress) return "";
  const parts = String(fullAddress)
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length <= 2) return parts.join(", ");
  // শেষের ২টি অংশ নেওয়া হয় (যেমন: "Bashundhara R/A, Dhaka") যাতে কার্ডে পরিষ্কার দেখায়
  const filtered = parts.filter(
    (p) => !/^\d{4}$/.test(p) && p.toLowerCase() !== "bangladesh"
  );
  if (filtered.length >= 2) {
    return `${filtered[filtered.length - 2]}, ${filtered[filtered.length - 1]}`;
  }
  return filtered[filtered.length - 1] || parts[parts.length - 1];
};

const MapLocationPickerModal = ({
  isOpen,
  onClose,
  onSelectLocation,
  initialLocation = "",
  initialCoords = null,
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState(initialLocation || "");
  const [selectedAddress, setSelectedAddress] = useState(initialLocation || "");
  const [coords, setCoords] = useState(initialCoords || DEFAULT_COORDS);
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const moveMapToLocation = (lat, lng, displayName) => {
    setCoords({ lat, lng });
    setSelectedAddress(displayName);
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([lat, lng], 16);
      markerRef.current.setLatLng([lat, lng]);
    }
  };

  // Reverse Geocode (Lat/Lng -> Address)
  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`
      );
      const data = await res.json();
      if (data?.display_name) {
        setSelectedAddress(data.display_name);
        setSearchQuery(data.display_name);
      } else {
        const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setSelectedAddress(fallback);
      }
    } catch {
      setSelectedAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    }
  };

  const queryNominatim = async (q) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        q
      )}&countrycodes=bd&limit=5&addressdetails=1&accept-language=en`
    );
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  };

  // Search Address -> Lat/Lng with smart fallback queries
  const handleSearchPlace = async (e) => {
    if (e) e.preventDefault();
    const raw = searchQuery.trim();
    if (!raw) return;

    setSearching(true);
    setSearchResults([]);

    try {
      // ১. পুরো ঠিকানা দিয়ে সার্চ
      let results = await queryNominatim(raw);

      // ২. না পেলে প্রথম অংশ (বাড়ি/হোল্ডিং নম্বর) বাদ দিয়ে সার্চ
      if (results.length === 0 && raw.includes(",")) {
        const withoutHouseNo = raw.split(",").slice(1).join(",").trim();
        if (withoutHouseNo) {
          results = await queryNominatim(withoutHouseNo);
        }
      }

      // ৩. তাও না পেলে শেষের ২-৩টি অংশ দিয়ে সার্চ (যেমন: Mirpur-1, Dhaka, Bangladesh)
      if (results.length === 0 && raw.includes(",")) {
        const parts = raw
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean);
        const broadQuery = parts.slice(-3).join(", ");
        if (broadQuery) {
          results = await queryNominatim(broadQuery);
        }
      }

      setSearchResults(results);

      if (results.length > 0) {
        const first = results[0];
        moveMapToLocation(
          parseFloat(first.lat),
          parseFloat(first.lon),
          first.display_name
        );
      } else {
        alert(
          "এই ঠিকানাটি ম্যাপে পাওয়া যায়নি। এলাকার নাম (যেমন: Mirpur-1, Dhaka) লিখে সার্চ করুন অথবা ম্যাপে পিন বসিয়ে দিন।"
        );
      }
    } catch (err) {
      console.error("Place search failed:", err);
    } finally {
      setSearching(false);
    }
  };

  // Current GPS Location
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCoords({ lat, lng });
      setSearchResults([]);
      if (mapInstanceRef.current && markerRef.current) {
        mapInstanceRef.current.setView([lat, lng], 16);
        markerRef.current.setLatLng([lat, lng]);
      }
      fetchAddressFromCoords(lat, lng);
    });
  };

  // Load Leaflet dynamically when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    const initLeaflet = () => {
      if (cancelled || !mapContainerRef.current || !window.L) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const startCoords = initialCoords?.lat ? initialCoords : coords;
      const map = window.L.map(mapContainerRef.current).setView(
        [startCoords.lat, startCoords.lng],
        14
      );

      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      const marker = window.L.marker([startCoords.lat, startCoords.lng], {
        draggable: true,
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        setCoords({ lat: pos.lat, lng: pos.lng });
        setSearchResults([]);
        fetchAddressFromCoords(pos.lat, pos.lng);
      });

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setCoords({ lat, lng });
        setSearchResults([]);
        fetchAddressFromCoords(lat, lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      setTimeout(() => {
        map.invalidateSize();
      }, 200);
    };

    if (!window.L) {
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = initLeaflet;
      document.body.appendChild(script);
    } else {
      initLeaflet();
    }

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    const finalLocation =
      selectedAddress.trim() ||
      searchQuery.trim() ||
      `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`;

    onSelectLocation({
      location: finalLocation,
      shortLocation: extractShortLocation(finalLocation),
      lat: coords.lat,
      lng: coords.lng,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <FaMapMarkerAlt className="text-red-500" />
            <h3 className="text-sm font-bold text-gray-900">
              Select Material Location on Map
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        {/* Search Input & Suggestions */}
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSearchPlace();
                }
              }}
              placeholder="Search area, road, or city (e.g., Mirpur-1, Dhaka)..."
              className="flex-1 px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#4f46e5]"
            />
            <button
              type="button"
              onClick={handleSearchPlace}
              disabled={searching}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <FaSearch />
              <span>{searching ? "..." : "Search"}</span>
            </button>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              title="Use my current location"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-semibold cursor-pointer"
            >
              <FaCrosshairs />
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="mt-2 bg-white border border-gray-200 rounded-lg max-h-36 overflow-y-auto divide-y divide-gray-100 shadow-xs">
              {searchResults.map((place, idx) => (
                <button
                  key={place.place_id || idx}
                  type="button"
                  onClick={() => {
                    moveMapToLocation(
                      parseFloat(place.lat),
                      parseFloat(place.lon),
                      place.display_name
                    );
                    setSearchResults([]);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-indigo-50 flex items-start gap-2 cursor-pointer"
                >
                  <FaMapMarkerAlt className="text-[#4f46e5] mt-0.5 shrink-0" />
                  <span className="line-clamp-2">{place.display_name}</span>
                </button>
              ))}
            </div>
          )}

          <p className="text-[11px] text-gray-500 mt-1.5">
            Click anywhere on the map or drag the pin to select the exact site location.
          </p>
        </div>

        {/* Interactive Map Box */}
        <div ref={mapContainerRef} className="w-full h-72 bg-gray-200 z-0" />

        {/* Selected Address Preview & Confirm */}
        <div className="p-4 bg-white border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-gray-700 flex-1">
            <span className="font-bold text-gray-900 block mb-0.5">
              Selected Location:
            </span>
            <p className="line-clamp-2 text-gray-600">
              {selectedAddress || "Click on the map to pick a location"}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <FaCheck />
              <span>Confirm Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { extractShortLocation };
export default MapLocationPickerModal;