import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    color: {
      type: String,
      default: "#64748b",
    },

    icon: {
      type: String,
      default: "wallet",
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

categorySchema.index(
  {
    userId: 1,
    name: 1,
  },

  {
    unique: true,
  },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
