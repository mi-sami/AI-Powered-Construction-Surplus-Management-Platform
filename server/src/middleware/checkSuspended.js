const User = require("../models/user.model");

const checkNotSuspended = async (req, res, next) => {
  try {
    // আপনার request body বা query বা headers থেকে userId / sellerId নেওয়া
    const userId =
      req.body?.sellerId ||
      req.body?.buyerId ||
      req.body?.userId ||
      req.headers["x-user-id"];

    if (!userId) return next();

    const user = await User.findById(userId);

    if (user && (user.isSuspended === true || user.status === "suspended")) {
      return res.status(403).json({
        success: false,
        suspended: true,
        message: "Your account has been suspended by Admin due to suspicious activity.",
      });
    }

    next();
  } catch (error) {
    next();
  }
};

module.exports = checkNotSuspended;