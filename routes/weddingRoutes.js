const express = require("express");
const {
  createWedding, getWeddings, assignVendor, updateWeddingStatus
} = require("../controllers/weddingController");
const { protect, plannerOnly } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.use(protect);
router.route("/").post(createWedding).get(getWeddings);
router.post("/:id/vendors", plannerOnly, validateObjectId, assignVendor);
router.patch("/:id/status", plannerOnly, validateObjectId, updateWeddingStatus);

module.exports = router;
