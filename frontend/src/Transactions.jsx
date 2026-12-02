
import { useEffect, useCallback, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  X,
  RefreshCw,
  Wallet,
  Download,
  CalendarDays,
} from "lucide-react";

import api from "./api";
import "./Transactions.css";

const initialForm = {
  title: "",
  transaction_type: "EXPENSE",
  category: "FOOD",
  amount: "",
  description: "",
  payment_method: "UPI",
  date: new Date().toISOString().slice(0, 10),
};

const categories = [
  "SALARY",
  "BUSINESS",
  "INVESTMENT",
  "FOOD",
  "SHOPPING",
  "TRAVEL",
  "BILLS",
  "HEALTH",
  "EDUCATION",
  "ENTERTAINMENT",
  "RENT",
  "OTHER",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));

const formatCategory = (value) =>
  (value || "OTHER")
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const buildFilterParams = () => {
    const params = {};

    if (search.trim()) params.search = search.trim();
    if (typeFilter) params.type = typeFilter;
    if (categoryFilter) params.category = categoryFilter;
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;

    return params;
  };

  const loadTransactions = useCallback(async () => {
    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be later than end date.");
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("transactions/", {
        params: buildFilterParams(),
      });

      const data = response.data;

      setTransactions(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load transactions. Check your Django server."
      );
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, categoryFilter, startDate, endDate]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleExport = async () => {
    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be later than end date.");
      return;
    }

    try {
      setExporting(true);
      setError("");
      setSuccess("");

      const response = await api.get("transactions/export/", {
        params: buildFilterParams(),
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "financepilot_transactions.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      setSuccess("Filtered transactions exported successfully!");
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to export transactions. Please try again."
      );
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("");
    setCategoryFilter("");
    setStartDate("");
    setEndDate("");
    setError("");
    setSuccess("");
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (transaction) => {
    setEditingId(transaction.id);

    setForm({
      title: transaction.title || "",
      transaction_type: transaction.transaction_type || "EXPENSE",
      category: transaction.category || "OTHER",
      amount: transaction.amount || "",
      description: transaction.description || "",
      payment_method: transaction.payment_method || "OTHER",
      date: transaction.date || initialForm.date,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`transactions/${editingId}/`, payload);
        setSuccess("Transaction updated successfully!");
      } else {
        await api.post("transactions/", payload);
        setSuccess("Transaction added successfully!");
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await loadTransactions();
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const messages = Object.entries(responseData)
          .map(([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${message}`;
          })
          .join(" | ");

        setError(messages || "Please check your transaction details.");
      } else {
        setError("Unable to save transaction. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (transaction) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${transaction.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`transactions/${transaction.id}/`);

      setSuccess("Transaction deleted successfully!");
      await loadTransactions();
    } catch {
      setError("Unable to delete this transaction.");
    }
  };

  const totalIncome = transactions
    .filter((item) => item.transaction_type === "INCOME")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter((item) => item.transaction_type === "EXPENSE")
    .reduce((total, item) => total + Number(item.amount), 0);

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage and track all your financial activity.</p>
        </div>

        <div className="transactions-header-actions">
          <button
            className="transaction-export-button"
            onClick={handleExport}
            disabled={exporting || loading || transactions.length === 0}
          >
            <Download size={18} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>

          <button className="transaction-add-button" onClick={openAddForm}>
            <Plus size={18} />
            Add Transaction
          </button>
        </div>
      </div>

      {error && (
        <div className="transaction-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="transaction-message success-message">
          {success}
        </div>
      )}

      <div className="transaction-summary">
        <div className="transaction-summary-card">
          <div className="transaction-summary-icon income-summary-icon">
            <ArrowUpRight size={22} />
          </div>
          <span>Income in current results</span>
          <h2>{formatCurrency(totalIncome)}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon expense-summary-icon">
            <ArrowDownRight size={22} />
          </div>
          <span>Expenses in current results</span>
          <h2>{formatCurrency(totalExpenses)}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon count-summary-icon">
            <Wallet size={22} />
          </div>
          <span>Transactions found</span>
          <h2>{transactions.length}</h2>
        </div>
      </div>

      <div className="transaction-controls">
        <div className="transaction-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
        >
          <option value="">All Types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option value={category} key={category}>
              {formatCategory(category)}
            </option>
          ))}
        </select>

        <button
          className="transaction-refresh-button"
          onClick={loadTransactions}
          title="Refresh transactions"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Date Range Filters */}
      <div className="transaction-date-filter-panel">
        <div className="transaction-date-filter-heading">
          <CalendarDays size={19} />
          <div>
            <h3>Filter by Date</h3>
            <p>Choose a date range for your transactions.</p>
          </div>
        </div>

        <div className="transaction-date-filter-controls">
          <div className="transaction-date-field">
            <label htmlFor="transaction-start-date">From</label>
            <input
              id="transaction-start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="transaction-date-field">
            <label htmlFor="transaction-end-date">To</label>
            <input
              id="transaction-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <button
            type="button"
            className="transaction-clear-filters-button"
            onClick={clearFilters}
          >
            <X size={17} />
            Clear Filters
          </button>
        </div>
      </div>

      <div className="transaction-table-panel">
        <div className="transaction-table-heading">
          <div>
            <h3>All Transactions</h3>
            <p>Your financial records from FinancePilot</p>
          </div>
        </div>

        {loading ? (
          <div className="transaction-empty">
            Loading transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div className="transaction-empty">
            <Wallet size={35} />
            <h3>No transactions found</h3>
            <p>Try changing your filters or add a new transaction.</p>
          </div>
        ) : (
          <div className="transaction-table-scroll">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => {
                  const isIncome =
                    transaction.transaction_type === "INCOME";

                  return (
                    <tr key={transaction.id}>
                      <td>
                        <div className="transaction-table-title">
                          <div
                            className={`transaction-table-icon ${
                              isIncome ? "income" : "expense"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowUpRight size={18} />
                            ) : (
                              <ArrowDownRight size={18} />
                            )}
                          </div>

                          <div>
                            <strong>{transaction.title}</strong>
                            <span>
                              {transaction.description || "No description"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{formatCategory(transaction.category)}</td>
                      <td>{transaction.date}</td>

                      <td>
                        <span
                          className={`transaction-type-badge ${
                            isIncome ? "income-badge" : "expense-badge"
                          }`}
                        >
                          {isIncome ? "Income" : "Expense"}
                        </span>
                      </td>

                      <td>
                        <strong
                          className={
                            isIncome ? "income-text" : "expense-text"
                          }
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </strong>
                      </td>

                      <td>
                        <div className="transaction-actions">
                          <button
                            onClick={() => openEditForm(transaction)}
                            title="Edit transaction"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(transaction)}
                            title="Delete transaction"
                            className="delete-action"
                          >
                            <Trash2 size={17} />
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
      </div>

      {showForm && (
        <div
          className="transaction-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <div className="transaction-modal">
            <div className="transaction-modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Transaction" : "Add Transaction"}
                </h2>
                <p>Enter your financial transaction details.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Transaction Title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Monthly Salary"
                maxLength={150}
                required
              />

              <div className="transaction-form-row">
                <div>
                  <label>Transaction Type</label>
                  <select
                    name="transaction_type"
                    value={form.transaction_type}
                    onChange={handleChange}
                  >
                    <option value="INCOME">Income</option>
                    <option value="EXPENSE">Expense</option>
                  </select>
                </div>

                <div>
                  <label>Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option value={category} key={category}>
                        {formatCategory(category)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="transaction-form-row">
                <div>
                  <label>Amount (₹)</label>
                  <input
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    required
                  />
                </div>

                <div>
                  <label>Date</label>
                  <input
                    name="date"
                    type="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label>Payment Method</label>
              <select
                name="payment_method"
                value={form.payment_method}
                onChange={handleChange}
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Debit/Credit Card</option>
                <option value="BANK">Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>

              <label>Description (Optional)</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add a short description..."
                rows="3"
              />

              <div className="transaction-form-actions">
                <button
                  type="button"
                  className="transaction-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="transaction-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Transaction"
                    : "Save Transaction"}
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
