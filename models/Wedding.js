const mongoose = require("mongoose");

const weddingSchema = new mongoose.Schema(
  {
    couple: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Couple",
      required: true
    },
    weddingDate: {
      type: Date,
      required: [true, "Wedding date is required"]
    },
    venueVendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null
    },
    assignedVendors: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor"
    }],
    status: {
      type: String,
      enum: ["planning", "confirmed", "cancelled"],
      default: "planning"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Wedding", weddingSchema);
