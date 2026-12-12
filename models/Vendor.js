const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Vendor name is required"],
      trim: true
    },
    category: {
      type: String,
      required: [true, "Vendor category is required"],
      enum: ["venue", "catering", "photography", "decoration", "music", "makeup", "other"]
    },
    email: {
      type: String,
      required: [true, "Vendor email is required"],
      lowercase: true,
      trim: true
    },
    phone: { type: String, trim: true, default: "" },
    price: { type: Number, min: 0, default: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vendor", vendorSchema);
