import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { handleApiAction } from "../Utils/ApiHandler";

// 1. GET: ইউজারের কেনা (My Orders) এবং বিক্রি হওয়া (Received Orders) সব অর্ডার ফেচ করা
export const fetchUserOrders = createAsyncThunk(
  "orders/fetchUserOrders",
  async (userIdentifier, { rejectWithValue }) => {
    try {
      const allOrders = await handleApiAction({
        action: "GET",
        target: "orders",
      });

      if (!Array.isArray(allOrders)) {
        return { myOrders: [], receivedOrders: [] };
      }

      const sortByLatest = (list) =>
        [...list].sort((a, b) => {
          const dateA = new Date(a.createdAt || a.dateTime || 0).getTime();
          const dateB = new Date(b.createdAt || b.dateTime || 0).getTime();
          return dateB - dateA;
        });

      const myOrders = userIdentifier
        ? allOrders.filter(
            (ord) =>
              String(ord.buyerId) === String(userIdentifier) ||
              String(ord.userId) === String(userIdentifier)
          )
        : allOrders;

      const receivedOrders = userIdentifier
        ? allOrders.filter(
            (ord) => String(ord.sellerId) === String(userIdentifier)
          )
        : [];

      return {
        myOrders: sortByLatest(myOrders),
        receivedOrders: sortByLatest(receivedOrders),
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// 2. SELLER ACTION: সেলার প্রোডাক্ট বুঝিয়ে দিয়ে "Mark as Completed" রিকোয়েস্ট পাঠাবে
export const requestOrderCompletion = createAsyncThunk(
  "orders/requestOrderCompletion",
  async (order, { rejectWithValue }) => {
    try {
      const orderId = order.id || order._id;
      const now = new Date();

      const updatedOrder = await handleApiAction({
        action: "EDIT",
        target: "orders",
        payload: {
          id: orderId,
          completionRequested: true,
          completionRequestedAt: now.toISOString(),
          orderStatus: "completion_requested",
          status: "completion_requested",
        },
      });

      // বায়ারের কাছে নোটিফিকেশন পাঠানো
      if (order.buyerId) {
        try {
          await handleApiAction({
            action: "ADD",
            target: "notifications",
            payload: {
              id: `notif_${Date.now()}`,
              userId: order.buyerId,
              type: "ORDER_COMPLETION_REQUEST",
              orderId: orderId,
              receiptNo: order.receiptNo || "",
              listingId: order.listingId || "",
              title: "Order Completion Confirmation",
              message: `${
                order.sellerName || "Seller"
              } says the order for "${
                order.listingTitle || "your item"
              }" (Order #${orderId}) is completed. Do you agree?`,
              isRead: false,
              actionResolved: false,
              createdAt: now.toISOString(),
            },
          });
        } catch (notifErr) {
          console.warn("Could not send completion request notification:", notifErr);
        }
      }

      return updatedOrder;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// 3. BUYER ACTION: বায়ার অ্যাগ্রি করলে উভয়ের প্রোফাইলে অর্ডারটি Completed হবে

export const respondOrderCompletion = createAsyncThunk(
  "orders/respondOrderCompletion",
  async ({ orderId, agree, notificationId }, { getState, rejectWithValue }) => {
    try {
      const now = new Date();
      const state = getState();
      const existingOrder =
        state.orders?.myOrders?.find(
          (o) => String(o.id || o._id) === String(orderId)
        ) ||
        state.orders?.receivedOrders?.find(
          (o) => String(o.id || o._id) === String(orderId)
        );

      const payload = agree
        ? {
            id: orderId,
            status: "Completed",
            orderStatus: "Completed",
            completionRequested: false,
            dueBalance: 0,
            ...(existingOrder?.totalAmount !== undefined && {
              totalPaid: Number(existingOrder.totalAmount),
            }),
            completedAt: now.toISOString(),
          }
        : {
            id: orderId,
            status: "confirmed",
            orderStatus: "confirmed",
            completionRequested: false,
          };

      const updatedOrder = await handleApiAction({
        action: "EDIT",
        target: "orders",
        payload,
      });

      // নোটিফিকেশন থেকে ক্লিক করলে নোটিফিকেশনটি আপডেট করা
      if (notificationId) {
        try {
          await handleApiAction({
            action: "EDIT",
            target: "notifications",
            payload: {
              id: notificationId,
              isRead: true,
              actionResolved: true,
            },
          });
        } catch {
          // ignore
        }
      }

      // সেলারকেও জানিয়ে দেওয়া যে বায়ার অর্ডার কমপ্লিশন অ্যাপ্রুভ করেছে
      if (agree && updatedOrder?.sellerId) {
        try {
          await handleApiAction({
            action: "ADD",
            target: "notifications",
            payload: {
              id: `notif_${Date.now() + 1}`,
              userId: updatedOrder.sellerId,
              type: "ORDER_COMPLETED",
              orderId: orderId,
              title: "Order Marked as Completed",
              message: `${
                updatedOrder.buyerName || "Buyer"
              } confirmed receipt and agreed that order "${
                updatedOrder.listingTitle || orderId
              }" is now Completed.`,
              isRead: false,
              createdAt: now.toISOString(),
            },
          });
        } catch {
          // ignore
        }
      }

      return updatedOrder;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// 4. BUYER CANCEL ACTION: ইন-প্রগ্রেস অর্ডার ক্যানসেল, প্রোডাক্ট আবার available ও সেলারকে নোটিফিকেশন
export const cancelUserOrder = createAsyncThunk(
  "orders/cancelUserOrder",
  async ({ order, reason }, { rejectWithValue }) => {
    try {
      const orderId = order.id || order._id;
      const now = new Date();

      const updatedOrder = await handleApiAction({
        action: "EDIT",
        target: "orders",
        payload: {
          id: orderId,
          status: "Cancelled",
          orderStatus: "Cancelled",
          completionRequested: false,
          cancellationReason: reason || "Cancelled by buyer",
          cancelledAt: now.toISOString(),
          advanceRefunded: false,
        },
      });

      if (order.listingId) {
        try {
          await handleApiAction({
            action: "EDIT",
            target: "listings",
            payload: {
              id: order.listingId,
              status: "available",
            },
          });
        } catch (listingErr) {
          console.warn("Could not relist product:", listingErr);
        }
      }

      if (order.sellerId) {
        try {
          await handleApiAction({
            action: "ADD",
            target: "notifications",
            payload: {
              id: `notif_${Date.now()}`,
              userId: order.sellerId,
              type: "ORDER_CANCELLED",
              orderId: orderId,
              receiptNo: order.receiptNo || "",
              listingId: order.listingId || "",
              title: "Order Cancelled by Buyer",
              message: `${order.buyerName || "A buyer"} cancelled the order for "${
                order.listingTitle || "your listing"
              }" (Order #${orderId}). Your listing is active again.`,
              isRead: false,
              createdAt: now.toISOString(),
            },
          });
        } catch (notifErr) {
          console.warn("Could not send cancellation notification:", notifErr);
        }
      }

      return updatedOrder;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const syncOrderInList = (list, updatedOrder) => {
  const idx = list.findIndex(
    (item) =>
      String(item.id || item._id) ===
      String(updatedOrder.id || updatedOrder._id)
  );
  if (idx !== -1) list[idx] = updatedOrder;
};

const orderSlice = createSlice({
  name: "orders",
  initialState: {
    myOrders: [],
    receivedOrders: [],
    loading: false,
    actionLoadingId: null,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders = action.payload.myOrders;
        state.receivedOrders = action.payload.receivedOrders;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Request Completion (Seller)
      .addCase(requestOrderCompletion.pending, (state, action) => {
        state.actionLoadingId =
          action.meta.arg?.id || action.meta.arg?._id;
      })
      .addCase(requestOrderCompletion.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        syncOrderInList(state.myOrders, action.payload);
        syncOrderInList(state.receivedOrders, action.payload);
      })
      .addCase(requestOrderCompletion.rejected, (state, action) => {
        state.actionLoadingId = null;
        state.error = action.payload;
      })
      // Respond Completion (Buyer)
      .addCase(respondOrderCompletion.pending, (state, action) => {
        state.actionLoadingId = action.meta.arg?.orderId;
      })
      .addCase(respondOrderCompletion.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        syncOrderInList(state.myOrders, action.payload);
        syncOrderInList(state.receivedOrders, action.payload);
      })
      .addCase(respondOrderCompletion.rejected, (state, action) => {
        state.actionLoadingId = null;
        state.error = action.payload;
      })
      // Cancel Order (Buyer)
      .addCase(cancelUserOrder.pending, (state, action) => {
        state.actionLoadingId =
          action.meta.arg?.order?.id || action.meta.arg?.order?._id;
      })
      .addCase(cancelUserOrder.fulfilled, (state, action) => {
        state.actionLoadingId = null;
        syncOrderInList(state.myOrders, action.payload);
        syncOrderInList(state.receivedOrders, action.payload);
      })
      .addCase(cancelUserOrder.rejected, (state, action) => {
        state.actionLoadingId = null;
        state.error = action.payload;
      });
  },
});

export default orderSlice.reducer;