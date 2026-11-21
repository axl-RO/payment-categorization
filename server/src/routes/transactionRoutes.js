import express from "express";

import {
  createTransaction,
  getTransactions,
  getPendingTransactions,
  assignCategory,
  updateTransaction,
  deleteTransaction
} from "../controllers/transactionController.js";

import protect from '../middleware/authMiddleware.js'

const router = express.Router()

router.post("/", protect, createTransaction)

router.get("/", protect, getTransactions)

router.get("/pending", protect, getPendingTransactions)

router.patch("/:id/category", protect, assignCategory);

router.patch("/:id", protect, updateTransaction)

router.delete("/:id", protect, deleteTransaction)

export default router