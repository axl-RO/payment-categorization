import { useState } from "react";
import api from "../services/api.js";

function AddTransaction() {
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("debit");
  const [occurredAt, setOccurredAt] = useState(
    new Date().toISOString().slice(0, 16),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/transactions", {
        merchant,
        amount: Number(amount),
        type,
        occurredAt: new Date(occurredAt).toISOString(),
      });

      setSuccess(
        response.data.autoCategorized
          ? `Transaction added and automatically categorized as ${response.data.category || "a category"}`
          : "Transaction added successfully",
      );

      setMerchant("");
      setAmount("");
      setType("debit");
      setOccurredAt(new Date().toISOString().slice(0, 16));
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-transaction-page">
      <h1>Add Transaction</h1>
      <p>Record a new transaction</p>

      <form onSubmit={handleSubmit} className="transaction-form">
        <div className="form-group">
          <label>Merchant</label>
          <input
            type="text"
            placeholder="e.g. Swiggy, Amazon,..."
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label>Transaction type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="debit">Debit (Money spent)</option>
            <option value="credit">Credit (Money received)</option>
          </select>
        </div>
        <div className="form-group">
          <label>Date & time</label>
          <input
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            required
          />
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Transaction"}
        </button>
      </form>

      {error && <p>{error}</p>}
      {success && <p>{success}</p>}
    </div>
  );
}

export default AddTransaction;
