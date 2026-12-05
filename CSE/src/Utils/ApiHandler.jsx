import axios from "axios";

const BASE_URL = "http://localhost:5000";

const getActiveUserId = () => {
  try {
    const raw =
      localStorage.getItem("user") || localStorage.getItem("currentUser");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed?.id || parsed?._id || "";
  } catch {
    return "";
  }
};

export const handleApiAction = async ({ action, target, payload = {} }) => {
  try {
    const uppercaseAction = action.toUpperCase();
    const userId = getActiveUserId();
    const config = userId ? { headers: { "x-user-id": String(userId) } } : {};

    if (uppercaseAction === "ADD") {
      const response = await axios.post(
        `${BASE_URL}/${target}`,
        payload,
        config
      );
      return response.data;
    }

    if (uppercaseAction === "EDIT" || uppercaseAction === "UPDATE") {
      if (!payload.id) throw new Error("ID is required for EDIT action!");
      const response = await axios.patch(
        `${BASE_URL}/${target}/${payload.id}`,
        payload,
        config
      );
      return response.data;
    }

    if (uppercaseAction === "DELETE") {
      if (!payload.id) throw new Error("ID is required for DELETE action!");
      const response = await axios.delete(
        `${BASE_URL}/${target}/${payload.id}`,
        config
      );
      return response.data;
    }

    if (uppercaseAction === "GET") {
      const url = payload.id
        ? `${BASE_URL}/${target}/${payload.id}`
        : `${BASE_URL}/${target}`;
      const response = await axios.get(url, config);
      return response.data;
    }

    throw new Error("Invalid Action Type!");
  } catch (error) {
    const status = error?.response?.status;
    const data = error?.response?.data;

    if (status === 403 && data?.suspended) {
      localStorage.removeItem("user");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    console.error(`API Handler Error [${action} on ${target}]:`, error);
    throw error;
  }
};