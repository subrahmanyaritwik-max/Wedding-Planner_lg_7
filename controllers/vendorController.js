const Vendor = require("../models/Vendor");

async function createVendor(req, res, next) {
  try {
    const { name, category, email, phone, price } = req.body;
    if (!name || !category || !email) {
      return res.status(400).json({ message: "Name, category and email are required." });
    }
    const vendor = await Vendor.create({
      name, category, email, phone, price, createdBy: req.user._id
    });
    res.status(201).json(vendor);
  } catch (error) { next(error); }
}

async function getVendors(req, res, next) {
  try {
    const vendors = await Vendor.find().populate("createdBy", "name email");
    res.json(vendors);
  } catch (error) { next(error); }
}

async function getVendorById(req, res, next) {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ message: "Vendor not found." });
    res.json(vendor);
  } catch (error) { next(error); }
}

async function updateVendor(req, res, next) {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!vendor) return res.status(404).json({ message: "Vendor not found." });
    res.json(vendor);
  } catch (error) { next(error); }
}

async function deleteVendor(req, res, next) {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) return res.status(404).json({ message: "Vendor not found." });
    res.json({ message: "Vendor deleted successfully." });
  } catch (error) { next(error); }
}

module.exports = { createVendor, getVendors, getVendorById, updateVendor, deleteVendor };
