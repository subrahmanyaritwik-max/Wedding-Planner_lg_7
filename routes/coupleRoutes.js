const express = require("express");
const {
  createCouple, getCouples, getCoupleById, updateCouple, deleteCouple
} = require("../controllers/coupleController");
const { protect } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.use(protect);
router.route("/").post(createCouple).get(getCouples);
router.route("/:id").all(validateObjectId).get(getCoupleById).put(updateCouple).delete(deleteCouple);

module.exports = router;
