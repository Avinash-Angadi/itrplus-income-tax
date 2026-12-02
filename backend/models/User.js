const { mongoose } = require("../config/db");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    plan: {
      type: String,
      enum: ["free", "pro", "business"],
      default: "free",
    },
    panNumber: { type: String, default: null },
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

// Expose a string `id` (mirrors the old Sequelize UUID primary key shape)
// so controllers/JWT payloads that read `user.id` keep working unchanged.
userSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

const User = mongoose.model("User", userSchema);

module.exports = User;
