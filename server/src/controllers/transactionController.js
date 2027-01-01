import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";
import { categorizeTransaction as applyCategorization } from "../services/categorizationService.js";
import MerchantRule from "../models/MerchantRule.js";

export const createTransaction = async (req, res) => {
  try {
    const { merchant, amount, type, occurredAt } = req.body;

    if (!merchant || !merchant.trim || amount === null) {
      return res.status(400).json({
        success: false,
        message: "Merchant and amount are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a positive number",
      });
    }

    if (type && !["debit", "credit"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type",
      });
    }

    const merchantKey = merchant.trim().toLowerCase().replace(/\s+/g, " ");

    const transaction = await Transaction.create({
      userId: req.user.id,
      merchant: merchant.trim(),
      merchantKey,
      amount: Number(amount),
      type: type || "debit",
      occurredAt: occurredAt || new Date(),
    });

    const result = await applyCategorization(transaction);

    return res.status(200).json({
      success: true,
      transaction: result.transaction,
      autoCategorized: result.autoCategorized,
      category: result.category || null,
    });
  } catch (error) {
    console.error("Create transaction error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const {
      categoryId,
      type,
      status,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { userId: req.user.id };

    if (categoryId) {
      filter.categoryId = categoryId;
    }

    if (type) {
      if (!["debit", "credit"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction type",
        });
      }

      filter.type = type;
    }

    if (status) {
      if (!["pending", "categorized", "ignored"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction status",
        });
      }
      filter.status = status;
    }

    if (search) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.merchant = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const skip = (currentPage - 1) * pageSize;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("categoryId", "name color icon")
        .sort({ occurredAt: -1 })
        .skip(skip)
        .limit(pageSize),

      Transaction.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      currentPage,
      totalPages: Math.ceil(total / pageSize),
      transactions,
    });
  } catch (error) {
    console.error("Get transaction error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPendingTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      userId: req.user.id,
      status: "pending",
    }).sort({ occurredAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const assignCategory = async (req, res) => {
  try {
    const { categoryId, rememberMerchant = true } = req.body;

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      });
    }

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      userId: req.user.id,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    transaction.categoryId = category._id;
    transaction.status = "categorized";

    await transaction.save();

    if (rememberMerchant === true) {
      await MerchantRule.findOneAndUpdate(
        {
          userId: req.user.id,
          merchantKey: transaction.merchantKey,
        },
        {
          $set: {
            categoryId: category._id,
            enabled: true,
            createdFrom: "user_selection",
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        },
      );
    }

    const updatedTransaction = await Transaction.findById(
      transaction._id,
    ).populate("categoryId", "name color icon");

    return res.status(200).json({
      success: true,
      message: "Transaction categorized successfully",
      transaction: updatedTransaction,
      remembered: rememberMerchant === true,
    });
  } catch (error) {
    console.error("Category assignment error", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { merchant, amount, type, occurredAt, categoryId } = req.body;

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }
    let merchantChanged = false;

    if (merchant !== undefined) {
      if (!merchant.trim()) {
        return res.status(400).json({
          success: false,
          message: "Merchant name cannot be empty",
        });
      }

      const newMerchantKey = merchant.trim().toLowerCase().replace(/\s+/g, " ");

      merchantChanged = newMerchantKey !== transaction.merchantKey;

      transaction.merchant = merchant.trim();
      transaction.merchantKey = newMerchantKey;
    }

    if (amount !== undefined) {
      if (!Number.isFinite(Number(amount)) || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a positive number",
        });
      }

      transaction.amount = Number(amount);
    }

    if (type !== undefined) {
      if (!["debit", "credit"].includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Transaction type",
        });
      }

      transaction.type = type;
    }

    if (occurredAt !== undefined) {
      const date = new Date(occurredAt);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction date",
        });
      }

      transaction.occurredAt = date;
    }

    if (categoryId !== undefined) {
      if (categoryId === null) {
        transaction.categoryId = null;
        transaction.status = "pending";
      } else {
        const category = await Category.findOne({
          _id: categoryId,
          userId: req.user.id,
        });

        if (!category) {
          return res.status(400).json({
            success: false,
            message: "Category not found",
          });
        }

        transaction.categoryId = category._id;
        transaction.status = "categorized";
      }
    }

    if (merchantChanged && categoryId === undefined) {
      await applyCategorization(transaction);
    } else {
      await transaction.save();
    }

    const updatedTransaction = await Transaction.findById(
      transaction._id,
    ).populate("categoryId", "name color icon");

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction: updatedTransaction,
    });
  } catch (error) {
    console.error("Update transaction error", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    return res.status(400).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Delete transaction error", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
