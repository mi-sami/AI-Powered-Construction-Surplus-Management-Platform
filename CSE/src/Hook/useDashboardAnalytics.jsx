import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchListings } from "../Feature/listingSlice";
import { handleApiAction } from "../Utils/ApiHandler";
import useAuthInfo from "./useAuthInfo";
import { buildDashboardAnalytics } from "../Utils/dashboardAnalytics";

const useDashboardAnalytics = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useAuthInfo();

  const { items: allListings = [], loading: listingsLoading } = useSelector(
    (state) => state.listings || {}
  );

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchListings());

    let isMounted = true;
    const loadOrders = async () => {
      setOrdersLoading(true);
      try {
        const data = await handleApiAction({ action: "GET", target: "orders" });
        if (isMounted) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        if (isMounted) {
          setOrdersLoading(false);
        }
      }
    };

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const analytics = useMemo(
    () =>
      buildDashboardAnalytics({
        allListings,
        orders,
        userId: user?.id || user?._id,
        defaultMaterialTitle: t("dashboard.defaultMaterialTitle"),
        defaultUnit: t("dashboard.defaultUnit"),
      }),
    [allListings, orders, user?.id, user?._id, t]
  );

  return {
    ...analytics,
    listingsLoading,
    ordersLoading,
  };
};

export default useDashboardAnalytics;