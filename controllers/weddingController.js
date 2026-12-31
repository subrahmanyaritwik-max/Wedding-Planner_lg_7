const Wedding = require("../models/Wedding");
const Couple = require("../models/Couple");
const Vendor = require("../models/Vendor");

async function createWedding(req, res, next) {
  try {
    const { couple, weddingDate } = req.body;
    if (!couple || !weddingDate) {
      return res.status(400).json({ message: "Couple ID and weddingDate are required." });
    }
    const coupleExists = await Couple.findById(couple);
    if (!coupleExists) return res.status(404).json({ message: "Couple not found." });

    const wedding = await Wedding.create({
      couple, weddingDate, createdBy: req.user._id
    });
    res.status(201).json(wedding);
  } catch (error) { next(error); }
}

async function getWeddings(req, res, next) {
  try {
    const weddings = await Wedding.find()
      .populate({
        path: "couple",
        populate: {
          path: "createdBy",
          select: "name email"
        }
      })
      .populate("venueVendor")
      .populate("assignedVendors");
    res.json(weddings);
  } catch (error) { next(error); }
}

async function assignVendor(req, res, next) {
  try {
    const { vendorId } = req.body;
    if (!vendorId) return res.status(400).json({ message: "vendorId is required." });

    const wedding = await Wedding.findById(req.params.id);
    if (!wedding) return res.status(404).json({ message: "Wedding not found." });

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: "Vendor not found." });

    // Data rule: a vendor cannot be booked twice on the same date.
    const start = new Date(wedding.weddingDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(wedding.weddingDate);
    end.setHours(23, 59, 59, 999);

    const alreadyBooked = await Wedding.findOne({
      _id: { $ne: wedding._id },
      weddingDate: { $gte: start, $lte: end },
      $or: [{ venueVendor: vendor._id }, { assignedVendors: vendor._id }]
    });

    if (alreadyBooked) {
      return res.status(409).json({ message: "This vendor is already booked on that date." });
    }

    const isAlreadyAssigned = wedding.assignedVendors.some(
      (id) => id.toString() === vendor._id.toString()
    );
    if (!isAlreadyAssigned) wedding.assignedVendors.push(vendor._id);

    if (vendor.category === "venue") wedding.venueVendor = vendor._id;

    await wedding.save();
    res.json({ message: "Vendor assigned successfully.", wedding });
  } catch (error) { next(error); }
}

async function updateWeddingStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!["planning", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be planning, confirmed or cancelled." });
    }

    const wedding = await Wedding.findById(req.params.id);
    if (!wedding) return res.status(404).json({ message: "Wedding not found." });

    // Limit rule: a venue vendor must be assigned before confirmation.
    if (status === "confirmed") {
      if (!wedding.venueVendor) {
        return res.status(400).json({
          message: "A wedding needs a venue vendor before it can be confirmed."
        });
      }
      const venue = await Vendor.findById(wedding.venueVendor);
      if (!venue || venue.category !== "venue") {
        return res.status(400).json({ message: "A valid venue vendor is required before confirmation." });
      }
    }

    wedding.status = status;
    await wedding.save();
    res.json({ message: "Wedding status updated.", wedding });
  } catch (error) { next(error); }
}

module.exports = { createWedding, getWeddings, assignVendor, updateWeddingStatus };
