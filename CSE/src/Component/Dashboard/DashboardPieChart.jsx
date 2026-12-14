import React, { useState } from "react";

const polarToCartesian = (cx, cy, r, angleInDegrees) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
};

const describeSlice = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    "M",
    cx,
    cy,
    "L",
    start.x,
    start.y,
    "A",
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    "Z",
  ].join(" ");
};

const DashboardPieChart = ({ data = [], loading = false }) => {
  const [hoveredId, setHoveredId] = useState(null);

  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  let cumulativeAngle = 0;
  const slices = data.map((item) => {
    const val = Number(item.value || 0);
    const percentage = total > 0 ? Math.round((val / total) * 100) : 0;
    const sweepAngle = total > 0 ? (val / total) * 360 : 0;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + sweepAngle;
    cumulativeAngle = endAngle;

    return {
      ...item,
      value: val,
      percentage,
      startAngle,
      endAngle,
      sweepAngle,
    };
  });

  const activeSlice = slices.find((s) => s.id === hoveredId);

  return (
    <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm flex flex-col justify-between h-full">
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-900">
          Active Ads vs Orders Received
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Distribution of your active advertisements and received orders
        </p>
      </div>

      {loading ? (
        <div className="h-52 flex items-center justify-center text-xs text-gray-400">
          Loading chart...
        </div>
      ) : total === 0 ? (
        <div className="h-52 flex items-center justify-center text-xs text-gray-400">
          No active advertisements or received orders yet.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-auto py-2">
          <div className="relative w-44 h-44 shrink-0">
            <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
              {slices.map((slice) => {
                if (slice.value <= 0) return null;

                // ১০০% হলে পূর্ণ বৃত্ত আঁকা হবে
                if (slice.sweepAngle >= 359.99) {
                  return (
                    <circle
                      key={slice.id}
                      cx="100"
                      cy="100"
                      r="85"
                      fill={slice.color}
                      onMouseEnter={() => setHoveredId(slice.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="transition-opacity cursor-pointer hover:opacity-90"
                    />
                  );
                }

                return (
                  <path
                    key={slice.id}
                    d={describeSlice(100, 100, 85, slice.startAngle, slice.endAngle)}
                    fill={slice.color}
                    stroke="#ffffff"
                    strokeWidth="2"
                    onMouseEnter={() => setHoveredId(slice.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="transition-transform origin-center cursor-pointer hover:scale-[1.02]"
                  />
                );
              })}
            </svg>

            {activeSlice && (
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2.5 py-1 rounded shadow whitespace-nowrap z-10">
                {activeSlice.label}: <strong>{activeSlice.value}</strong> ({activeSlice.percentage}%)
              </div>
            )}
          </div>

          <div className="w-full sm:w-auto space-y-3">
            {slices.map((slice) => (
              <div
                key={slice.id}
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="flex items-center justify-between sm:justify-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition cursor-pointer"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <div className="text-xs">
                  <p className="font-semibold text-gray-800">{slice.label}</p>
                  <p className="text-gray-500">
                    {slice.value} ({slice.percentage}%)
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPieChart;