const { mongoose } = require("../config/db");

const documentSchema = new mongoose.Schema(
  {
    field: { type: String, default: "document" },
    originalName: String,
    storedPath: String,
    uploadedAt: { type: String, default: () => new Date().toISOString() },
  },
  { _id: false }
);

const filingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assessmentYear: { type: String, required: true }, // e.g. "2025-26"
    status: {
      type: String,
      enum: ["draft", "calculated", "reviewed", "filed"],
      default: "draft",
    },
    // Raw inputs the user entered
    grossSalary: { type: Number, default: 0 },
    otherIncome: { type: Number, default: 0 },
    homeLoanInterest: { type: Number, default: 0 },
    section80C: { type: Number, default: 0 },
    section80D: { type: Number, default: 0 },
    tdsAlreadyPaid: { type: Number, default: 0 },
    regime: { type: String, enum: ["old", "new"], default: "new" },
    // Computed results snapshot (stored so history doesn't shift if tax rules change later)
    computationSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    documents: { type: [documentSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

filingSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

const Filing = mongoose.model("Filing", filingSchema);

module.exports = Filing;
