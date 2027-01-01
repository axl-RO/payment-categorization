import mongoose from "mongoose";

const transactionSchema = mongoose.Schema(
  {
    merchant: {
      type: String,
      required: true,
      trim: true,
    },

    merchantKey: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    type: {
      type: String,
      enum: ["debit", "credit"],
      default: "debit",
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "categorized", "ignored"],
      default: "pending",
    },

    source: {
      type: String,
      enum: ["manual", "android_notification", "import"],
      default: "manual",
    },

    occurredAt: {
      type: Date,
      default: Date.now,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },

  {
    timestamps: true,
  },
);

transactionSchema.index({ userId: 1, occurredAt: -1 });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
