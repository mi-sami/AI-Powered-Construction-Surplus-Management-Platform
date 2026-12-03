import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useAuthInfo from "../useAuthInfo";
import {
  fetchUserOrders,
  cancelUserOrder,
  requestOrderCompletion,
  respondOrderCompletion,
} from "../../Feature/orderSlice";

export const normalizeOrderStatus = (status = "") => {
  const s = String(status).toLowerCase().trim();
  if (["completed", "delivered", "finished"].includes(s)) return "completed";
  if (["cancelled", "canceled", "rejected"].includes(s)) return "cancelled";
  return "in_progress"; // confirmed, completion_requested, processing
};

export const useOrderHistory = (mode = "buyer") => {
  const dispatch = useDispatch();
  const { user } = useAuthInfo();
  const userIdentifier = user?.id || user?._id || "";

  const {
    myOrders = [],
    receivedOrders = [],
    loading = false,
    actionLoadingId = null,
    error = null,
  } = useSelector((state) => state.orders || {});

  const sourceOrders = mode === "seller" ? receivedOrders : myOrders;

  const [activeTab, setActiveTab] = useState("all");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    dispatch(fetchUserOrders(userIdentifier));
  }, [dispatch, userIdentifier]);

  const stats = useMemo(() => {
    return sourceOrders.reduce(
      (acc, ord) => {
        const group = normalizeOrderStatus(ord.status || ord.orderStatus);
        acc.all += 1;
        acc[group] += 1;
        return acc;
      },
      { all: 0, in_progress: 0, completed: 0, cancelled: 0 }
    );
  }, [sourceOrders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === "all") return sourceOrders;
    return sourceOrders.filter(
      (ord) => normalizeOrderStatus(ord.status || ord.orderStatus) === activeTab
    );
  }, [sourceOrders, activeTab]);

  const selectedOrder = useMemo(() => {
    if (!filteredOrders.length) return null;
    const found = filteredOrders.find(
      (ord) => String(ord.id || ord._id) === String(selectedOrderId)
    );
    return found || filteredOrders[0];
  }, [filteredOrders, selectedOrderId]);

  const handleCancelOrder = async (orderId, reason) => {
    const targetOrder =
      sourceOrders.find((o) => String(o.id || o._id) === String(orderId)) || {
        id: orderId,
      };
    const action = await dispatch(
      cancelUserOrder({ order: targetOrder, reason })
    );
    return !action.error;
  };

  const handleRequestCompletion = async (order) => {
    const action = await dispatch(requestOrderCompletion(order));
    return !action.error;
  };

  const handleRespondCompletion = async (orderId, agree, notificationId) => {
    const action = await dispatch(
      respondOrderCompletion({ orderId, agree, notificationId })
    );
    return !action.error;
  };

  return {
    orders: filteredOrders,
    stats,
    loading,
    actionLoadingId,
    error,
    activeTab,
    setActiveTab,
    selectedOrder,
    setSelectedOrderId,
    handleCancelOrder,
    handleRequestCompletion,
    handleRespondCompletion,
  };
};