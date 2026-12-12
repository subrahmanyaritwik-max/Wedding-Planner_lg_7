const express = require("express");
const {
  createVendor, getVendors, getVendorById, updateVendor, deleteVendor
} = require("../controllers/vendorController");
const { protect } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.use(protect);
router.route("/").post(createVendor).get(getVendors);
router.route("/:id").all(validateObjectId).get(getVendorById).put(updateVendor).delete(deleteVendor);

module.exports = router;
