const nodemailer = require("nodemailer");
const Notification = require("../models/Notification");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

async function sendListingDecisionNotification({
  user,
  listingTitle,
  listingId,
  decision, // "approved" বা "rejected"
  rejectReason = "",
}) {
  try {
    const userId = String(user?.id || user?._id || "");
    if (!userId) return;

    const isApproved = decision === "approved";
    const title = isApproved
      ? "Advertisement Approved!"
      : "Advertisement Rejected";

    const message = isApproved
      ? `Your advertisement "${listingTitle}" has been approved by Admin and is now live on the marketplace.`
      : `Your advertisement "${listingTitle}" was rejected by Admin.${
          rejectReason ? ` Reason: ${rejectReason}` : ""
        }`;

    // ১. ডাটাবেসে ইন-অ্যাপ নোটিফিকেশন সেভ করা
    await Notification.create({
      userId,
      title,
      message,
      type: isApproved ? "listing_approved" : "listing_rejected",
      listingId: listingId ? String(listingId) : null,
      isRead: false,
    });

    // ২. ইউজারের ইমেইল থাকলে Gmail SMTP দিয়ে নোটিফিকেশন পাঠানো
    if (user?.email && process.env.SMTP_EMAIL) {
      await transporter.sendMail({
        from: `"Surplus Exchange" <${process.env.SMTP_EMAIL}>`,
        to: user.email,
        subject: `${title} — ${listingTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: ${isApproved ? "#059669" : "#dc2626"}; margin-bottom: 10px;">
              ${title}
            </h2>
            <p style="font-size: 14px; color: #374151;">
              Hello <strong>${user.name || "User"}</strong>,
            </p>
            <p style="font-size: 14px; color: #4b5563; line-height: 1.5;">
              ${message}
            </p>
            <p style="font-size: 12px; color: #6b7280; margin-top: 20px;">
              — Surplus Exchange Moderation Team
            </p>
          </div>
        `,
      });
    }
  } catch (err) {
    console.error("Failed to send listing decision notification:", err.message);
  }
}

module.exports = { sendListingDecisionNotification };