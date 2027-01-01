import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Receipt, Pencil } from "lucide-react";
import api from "../services/api.js";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCategories, setSelectedCategories] = useState({});
  const [rememberMerchant, setRememberMerchant] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categorizingTransactions, setCategorizingTransactions] = useState({});
  const [categorizationError, setCategorizationError] = useState({});
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editForm, setEditForm] = useState({
    merchant: "",
    amount: "",
    type: "debit",
    occurredAt: "",
    categoryId: "",
  });
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [categoryChanged, setCategoryChanged] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchTransactions = async () => {
        try {
          setLoading(true);
          const response = await api.get("/transactions", {
            params: {
              search: search,
              type: type,
              status: status,
              categoryId: selectedCategory,
              page: currentPage,
            },
          });

          setTransactions(response.data.transactions);
          setCurrentPage(response.data.currentPage);
          setTotalPages(response.data.totalPages);

          setError("");
        } catch (error) {
          setError(
            error.response?.data?.message || "Failed to fetch transactions",
          );
        } finally {
          setLoading(false);
        }
      };

      fetchTransactions();
    }, 500);

    return () => clearTimeout(timer);
  }, [search, type, status, selectedCategory, currentPage]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        // console.log("Category API response: ", response.data);
        setCategories(response.data.categories);
      } catch (error) {
        console.error("Failed to fetch categories: ", error);
      }
    };

    fetchCategories();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleCategorize = async (transactionId) => {
    const categoryId = selectedCategories[transactionId];

    if (!categoryId) {
      setCategorizationError((prev) => ({
        ...prev,
        [transactionId]: "Please select a category first",
      }));
      return;
    }

    try {
      console.log("Sending PATCH request...");

      setCategorizingTransactions((prev) => ({
        ...prev,
        [transactionId]: true,
      }));

      setCategorizationError((prev) => ({
        ...prev,
        [transactionId]: "",
      }));

      const response = await api.patch(
        `/transactions/${transactionId}/category`,
        {
          categoryId,
          rememberMerchant: rememberMerchant[transactionId] ?? true,
        },
      );

      console.log("PATCH response: ", response.data);

      if (status === "pending") {
        setTransactions((prev) =>
          prev.filter((transaction) => transaction._id !== transactionId),
        );
      } else {
        setTransactions((prev) =>
          prev.map((transaction) =>
            transaction._id === transactionId
              ? response.data.transaction
              : transaction,
          ),
        );
      }

      setSelectedCategories((prev) => ({
        ...prev,
        [transactionId]: "",
      }));

      setRememberMerchant((prev) => ({
        ...prev,
        [transactionId]: true,
      }));
    } catch (error) {
      setCategorizationError((prev) => ({
        ...prev,
        [transactionId]:
          error.response?.data?.message || "Failed to categorize transaction",
      }));
    } finally {
      setCategorizingTransactions((prev) => ({
        ...prev,
        [transactionId]: false,
      }));
    }
  };

  const handleEdit = async (transaction) => {
    setEditingTransaction(transaction);

    setEditForm({
      merchant: transaction.merchant,
      amount: transaction.amount,
      type: transaction.type,
      occurredAt: new Date(transaction.occurredAt).toISOString().slice(0, 16),
      categoryId: transaction.categoryId?._id || "",
    });

    setEditError("");
    setCategoryChanged(false);
  };

  const handleUpdateTransaction = async (e) => {
    e.preventDefault();

    if (!editForm.merchant.trim()) {
      setEditError("Merchant name cannot be empty");
      return;
    }

    if (
      !Number.isFinite(Number(editForm.amount)) ||
      Number(editForm.amount) <= 0
    ) {
      setEditError("Enter a valid amount");
      return;
    }

    try {
      setSavingEdit(true);
      setEditError("");

      const updateData = {
        merchant: editForm.merchant,
        amount: Number(editForm.amount),
        type: editForm.type,
        occurredAt: new Date(editForm.occurredAt).toISOString(),
      };

      if (categoryChanged) {
        updateData.categoryId = editForm.categoryId || null;
      }

      const response = await api.patch(
        `/transactions/${editingTransaction._id}`,
        updateData,
      );

      setTransactions((prev) =>
        prev.map((transaction) =>
          transaction._id === editingTransaction._id
            ? response.data.transaction
            : transaction,
        ),
      );

      setEditingTransaction(null);
      setCategoryChanged(false);
    } catch (error) {
      console.error("Update transaction error:", error.response?.data || error);
      setEditError(
        error.response?.data?.message || "Failed to update transaction",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading && transactions.length === 0) {
    return <p>Loading transactions...</p>;
  }

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <h1>Transactions</h1>
          <p>View and manage your transactions</p>
        </div>

        <div className="transaction-count">
          <Receipt size={18} />
          <span>{transactions.length} transactions</span>
        </div>
      </div>
      <div className="transactions-toolbar">
        <div className="transactions-category">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="transactions-filters">
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All types</option>
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All status</option>
            <option value="categorized">Categorized</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="transactions-search">
          <input
            type="text"
            placeholder="Search merchant..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="transactions-feedback">
          {loading && <p>Updating results...</p>}
          {error && <p>{error}</p>}
        </div>
      </div>

      <div className="transactions-card">
        {transactions.length === 0 ? (
          <div className="empty-transactions">
            <Receipt size={36} />
            <h3>No transactions found</h3>
            <p>Your transactions will appear here</p>
          </div>
        ) : (
          <div className="transactions-table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Merchant</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => {
                  const isCredit = transaction.type === "credit";

                  return (
                    <tr key={transaction._id}>
                      <td className="merchant-cell">
                        <span className="merchant-icon">
                          {isCredit ? (
                            <ArrowDownLeft size={18} />
                          ) : (
                            <ArrowUpRight size={18} />
                          )}
                        </span>
                        <span>{transaction.merchant}</span>
                      </td>

                      <td>
                        {transaction.status === "pending" ? (
                          <select
                            value={selectedCategories[transaction._id] || ""}
                            onChange={(e) =>
                              setSelectedCategories((prev) => ({
                                ...prev,
                                [transaction._id]: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select category</option>

                            {categories.map((category) => (
                              <option key={category._id} value={category._id}>
                                {category.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className="category-badge"
                            style={{
                              backgroundColor:
                                transaction.categoryId?.color || "#E5E7EB",
                              color: "#111827",
                            }}
                          >
                            {transaction.categoryId?.name || "Uncategorized"}
                          </span>
                        )}
                      </td>

                      <td>
                        <span className={`type-badge ${transaction.type}`}>
                          {transaction.type}
                        </span>
                      </td>

                      <td className={`amount-cell ${transaction.type}`}>
                        {isCredit ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </td>

                      <td className="date-cell">
                        {formatDate(transaction.occurredAt)}
                      </td>

                      <td>
                        <span className={`status-badge ${transaction.status}`}>
                          {transaction.status}
                        </span>
                      </td>

                      <td>
                        <div className="transaction-actions">
                          {transaction.status === "pending" && (
                            <div className="categorize-controls">
                              <label>
                                <input
                                  type="checkbox"
                                  checked={
                                    rememberMerchant[transaction._id] ?? true
                                  }
                                  onChange={(e) =>
                                    setRememberMerchant((prev) => ({
                                      ...prev,
                                      [transaction._id]: e.target.checked,
                                    }))
                                  }
                                />
                                Remember Merchant
                              </label>

                              <button
                                className="categorize-button"
                                onClick={() =>
                                  handleCategorize(transaction._id)
                                }
                                disabled={
                                  categorizingTransactions[transaction._id]
                                }
                              >
                                {categorizingTransactions[transaction._id]
                                  ? "Categorizing..."
                                  : "Categorize"}
                              </button>

                              {categorizationError[transaction._id] && (
                                <span className="categorization-error">
                                  {categorizationError[transaction._id]}
                                </span>
                              )}
                            </div>
                          )}

                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => handleEdit(transaction)}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="transactions-pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {editingTransaction && (
        <div className="modal-overlay">
          <div className="edit-modal">
            <h2>Edit Transaction</h2>

            {editError && <p className="edit-error">{editError}</p>}

            <form onSubmit={handleUpdateTransaction}>
              <label>
                Merchant
                <input
                  type="text"
                  value={editForm.merchant}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      merchant: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Amount (₹)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editForm.amount}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      amount: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Transaction Type
                <select
                  value={editForm.type}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      type: e.target.value,
                    })
                  }
                >
                  <option value="debit">Debit</option>
                  <option value="credit">Credit</option>
                </select>
              </label>

              <label>
                Date
                <input
                  type="datetime-local"
                  value={editForm.occurredAt}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      occurredAt: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Category
                <select
                  value={editForm.categoryId}
                  onChange={(e) => {
                    setCategoryChanged(true);

                    setEditForm({
                      ...editForm,
                      categoryId: e.target.value,
                    });
                  }}
                >
                  <option value="">Uncategorized</option>

                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="edit-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingTransaction(null)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Change"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
