const express = require("express");
const {
  createVendor, getVendors, getVendorById, updateVendor, deleteVendor
} = require("../controllers/vendorController");
const { protect, plannerOnly } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.use(protect);
router.route("/").post(plannerOnly, createVendor).get(getVendors);
router.route("/:id").all(validateObjectId).get(getVendorById).put(plannerOnly, updateVendor).delete(plannerOnly, deleteVendor);

module.exports = router;
