const Center = require("../models/Center");
const { errorResponse } = require("../middleware/error");

const getCenter = async (req, res, next) => {
  try {
    const center = await Center.findById(req.user.centerId).lean();
    if (!center) {
      return errorResponse(res, 404, "CENTER_NOT_FOUND", "Center not found");
    }
    res.json(center);
  } catch (err) {
    next(err);
  }
};

module.exports = { getCenter };
