const Filing = require("../models/Filing");
const User = require("../models/User");
const { computeTax } = require("../utils/taxEngine");
const { streamFilingPdf } = require("../utils/generateFilingPdf");

async function listFilings(req, res, next) {
  try {
    const filings = await Filing.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json({ filings });
  } catch (err) {
    next(err);
  }
}

async function getFiling(req, res, next) {
  try {
    const filing = await Filing.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!filing) return res.status(404).json({ error: "Filing not found" });
    res.json({ filing });
  } catch (err) {
    next(err);
  }
}

async function createFiling(req, res, next) {
  try {
    const {
      assessmentYear,
      grossSalary = 0,
      otherIncome = 0,
      homeLoanInterest = 0,
      section80C = 0,
      section80D = 0,
      tdsAlreadyPaid = 0,
      regime = "new",
    } = req.body;

    const computationSnapshot = computeTax({
      grossSalary,
      otherIncome,
      homeLoanInterest,
      section80C,
      section80D,
      regime,
    });

    const filing = await Filing.create({
      userId: req.user.id,
      assessmentYear,
      grossSalary,
      otherIncome,
      homeLoanInterest,
      section80C,
      section80D,
      tdsAlreadyPaid,
      regime,
      status: "calculated",
      computationSnapshot,
    });

    res.status(201).json({ filing });
  } catch (err) {
    next(err);
  }
}

async function updateFiling(req, res, next) {
  try {
    const filing = await Filing.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!filing) return res.status(404).json({ error: "Filing not found" });

    const fields = [
      "grossSalary",
      "otherIncome",
      "homeLoanInterest",
      "section80C",
      "section80D",
      "tdsAlreadyPaid",
      "regime",
      "status",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) filing[f] = req.body[f];
    });

    // Recompute snapshot whenever the underlying numbers change
    filing.computationSnapshot = computeTax({
      grossSalary: filing.grossSalary,
      otherIncome: filing.otherIncome,
      homeLoanInterest: filing.homeLoanInterest,
      section80C: filing.section80C,
      section80D: filing.section80D,
      regime: filing.regime,
    });

    await filing.save();
    res.json({ filing });
  } catch (err) {
    next(err);
  }
}

async function deleteFiling(req, res, next) {
  try {
    const deleted = await Filing.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!deleted) return res.status(404).json({ error: "Filing not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function uploadDocument(req, res, next) {
  try {
    const filing = await Filing.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!filing) return res.status(404).json({ error: "Filing not found" });
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const docs = filing.documents || [];
    docs.push({
      field: req.body.field || "document",
      originalName: req.file.originalname,
      storedPath: `/uploads/${req.file.filename}`,
      uploadedAt: new Date().toISOString(),
    });
    filing.documents = docs;
    await filing.save();

    res.status(201).json({ filing });
  } catch (err) {
    next(err);
  }
}

async function downloadPdf(req, res, next) {
  try {
    const filing = await Filing.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!filing) return res.status(404).json({ error: "Filing not found" });
    if (!filing.computationSnapshot) {
      return res.status(400).json({ error: "Filing has no computation yet" });
    }

    const user = await User.findById(req.user.id);
    streamFilingPdf(res, { user, filing });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listFilings,
  getFiling,
  createFiling,
  updateFiling,
  deleteFiling,
  uploadDocument,
  downloadPdf,
};
