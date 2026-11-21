import mongoose from "mongoose";

const merchantRuleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    merchantKey: {
      type: String,
      lowercase: true,
      required: true,
      trim: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    enabled: {
      type: Boolean,
      default: true,
    },

    createdFrom: {
      type: String,
      enum: ["user_selection"],
      default: "user_selection",
    },
  },

  {
    timestamps: true,
  },
);

merchantRuleSchema.index(
  {
    userId: 1,
    merchantKey: 1,
  },
  {
    unique: true,
  },
);

const MerchantRule = mongoose.model("MerchantRule", merchantRuleSchema);

export default MerchantRule;
