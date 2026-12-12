const mongoose = require("mongoose");

const coupleSchema = new mongoose.Schema(
  {
    names: {
      type: String,
      required: [true, "Couple names are required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Couple email is required"],
      lowercase: true,
      trim: true
    },
    weddingDate: {
      type: Date,
      required: [true, "Wedding date is required"]
    },
    notes: { type: String, trim: true, default: "" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Couple", coupleSchema);
