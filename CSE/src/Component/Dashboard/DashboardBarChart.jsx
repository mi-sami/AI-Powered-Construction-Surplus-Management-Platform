import React from "react";

const DashboardBarChart = ({ data = [], loading = false }) => {
  const maxVal = Math.max(
    1,
    ...data.map((item) => Number(item.value || 0))
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm flex flex-col justify-between h-full">
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-900">
          Activity Overview (Bar Chart)
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Comparison across listings and order metrics
        </p>
      </div>

      {loading ? (
        <div className="h-52 flex items-center justify-center text-xs text-gray-400">
          Loading chart...
        </div>
      ) : (
        <div className="h-52 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-gray-100">
          {data.map((item) => {
            const val = Number(item.value || 0);
            const heightPercent = Math.max(6, Math.round((val / maxVal) * 100));

            return (
              <div
                key={item.id}
                className="flex-1 flex flex-col items-center justify-end h-full group"
              >
                <span className="text-xs font-bold text-gray-800 mb-1.5">
                  {val}
                </span>

                <div className="w-full max-w-[44px] h-36 flex items-end justify-center bg-gray-100/80 rounded-t-md overflow-hidden">
                  <div
                    style={{
                      height: `${val === 0 ? 4 : heightPercent}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.label}: ${val}`}
                    className="w-full rounded-t-md transition-all duration-300 group-hover:opacity-85"
                  />
                </div>

                <span className="text-[11px] font-medium text-gray-600 text-center mt-2 line-clamp-1">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DashboardBarChart;