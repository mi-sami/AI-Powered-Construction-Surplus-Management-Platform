import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { handleApiAction } from "../Utils/ApiHandler";
import useAuthInfo from "../Hook/useAuthInfo";
import AdminNavbar from "../Component/Admin/AdminNavbar";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { setUser } = useAuthInfo();
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [flaggedItems, setFlaggedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const [listingsData, usersData, dbFlaggedData] = await Promise.all([
          handleApiAction({ action: "GET", target: "listings" }),
          handleApiAction({ action: "GET", target: "users" }),
          handleApiAction({ action: "GET", target: "flaggedItems" }).catch(
            () => []
          ),
        ]);

        const safeListings = Array.isArray(listingsData) ? listingsData : [];
        const safeUsers = Array.isArray(usersData) ? usersData : [];
        const safeDbFlagged = Array.isArray(dbFlaggedData) ? dbFlaggedData : [];

        setListings(safeListings);
        setUsers(safeUsers);

        const aiFlaggedMapped = safeDbFlagged.map((doc) => {
          const seller = safeUsers.find(
            (u) => String(u.id || u._id) === String(doc.sellerId)
          );
          return {
            id: doc.id || String(doc._id),
            type: doc.type || "listing",
            listingId: doc.listingId || null,
            title: doc.title || "Suspicious Activity",
            sellerName:
              doc.sellerName ||
              (seller
                ? `User #${String(seller.id || seller._id).slice(-6)}`
                : doc.sellerId
                ? `User #${String(doc.sellerId).slice(-6)}`
                : "Anonymous"),
            sellerId: doc.sellerId || null,
            riskScore: doc.riskScore ?? 75,
            level: doc.level || "High",
            reviewStatus: doc.reviewStatus || "Open",
            reasons:
              Array.isArray(doc.reasons) && doc.reasons.length > 0
                ? doc.reasons
                : ["Flagged by AI security monitor"],
            occurDetails: doc.occurDetails || "",
            images: Array.isArray(doc.images) ? doc.images : [],
            raw: doc,
          };
        });

        const listingFlaggedMapped = safeListings
          .filter(
            (item) =>
              item.isSuspicious || item.status === "flagged" || item.riskLevel
          )
          .filter(
            (item) =>
              !aiFlaggedMapped.some(
                (f) =>
                  String(f.listingId || f.id) === String(item.id || item._id)
              )
          )
          .map((item) => {
            const seller = safeUsers.find(
              (u) => String(u.id || u._id) === String(item.sellerId)
            );
            const refId = seller?.id || seller?._id || item.sellerId;
            return {
              id: item.id || item._id,
              type: "listing",
              listingId: item.id || item._id,
              title: `${item.title}${
                item.quantity ? `, ${item.quantity} ${item.unit || ""}` : ""
              }`,
              sellerName: refId ? `User #${String(refId).slice(-6)}` : "Seller",
              sellerId: item.sellerId,
              riskScore: item.riskScore || 82,
              level: item.riskLevel || "High",
              reviewStatus: item.reviewStatus || "Open",
              reasons: item.flagReasons || [
                "Suspicious listing activity detected",
              ],
              images: item.images || [],
              raw: item,
            };
          });

        setFlaggedItems([...aiFlaggedMapped, ...listingFlaggedMapped]);
      } catch (error) {
        console.error("Failed to fetch admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("adminAuth");
    if (setUser) setUser(null);
    navigate("/admin/login", { replace: true });
  };

  const pendingApprovalsCount = users.filter(
    (u) =>
      u.role !== "admin" &&
      u.accountType !== "Admin" &&
      (u.status || "pending").toLowerCase() === "pending"
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f6f2] font-sans text-gray-900">
      <AdminNavbar
        onLogout={handleLogout}
        pendingCount={pendingApprovalsCount}
      />

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8">
        <Outlet
          context={{
            users,
            setUsers,
            listings,
            setListings,
            flaggedItems,
            setFlaggedItems,
            loading,
          }}
        />
      </main>
    </div>
  );
};

export default AdminDashboard;