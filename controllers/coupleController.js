const Couple = require("../models/Couple");

async function createCouple(req, res, next) {
  try {
    const { names, email, weddingDate, notes } = req.body;
    if (!names || !email || !weddingDate) {
      return res.status(400).json({ message: "Names, email and weddingDate are required." });
    }
    const couple = await Couple.create({
      names, email, weddingDate, notes, createdBy: req.user._id
    });
    res.status(201).json(couple);
  } catch (error) { next(error); }
}

async function getCouples(req, res, next) {
  try {
    const couples = await Couple.find().populate("createdBy", "name email");
    res.json(couples);
  } catch (error) { next(error); }
}

async function getCoupleById(req, res, next) {
  try {
    const couple = await Couple.findById(req.params.id);
    if (!couple) return res.status(404).json({ message: "Couple not found." });
    res.json(couple);
  } catch (error) { next(error); }
}

async function updateCouple(req, res, next) {
  try {
    const couple = await Couple.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!couple) return res.status(404).json({ message: "Couple not found." });
    res.json(couple);
  } catch (error) { next(error); }
}

async function deleteCouple(req, res, next) {
  try {
    const couple = await Couple.findByIdAndDelete(req.params.id);
    if (!couple) return res.status(404).json({ message: "Couple not found." });
    res.json({ message: "Couple deleted successfully." });
  } catch (error) { next(error); }
}

module.exports = { createCouple, getCouples, getCoupleById, updateCouple, deleteCouple };
