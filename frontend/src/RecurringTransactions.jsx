
import { useEffect, useState } from "react";
import {
  Repeat,
  Plus,
  RefreshCw,
  Pause,
  Play,
  Trash2,
  CalendarDays,
  Wallet,
} from "lucide-react";

import api from "./api";
import "./RecurringTransactions.css";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "No date";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCategory = (value) =>
  (value || "OTHER")
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const initialForm = {
  title: "",
  transaction_type: "EXPENSE",
  category: "OTHER",
  amount: "",
  description: "",
  payment_method: "UPI",
  frequency: "MONTHLY",
  start_date: new Date().toISOString().slice(0, 10),
  next_due_date: new Date().toISOString().slice(0, 10),
  end_date: "",
  is_active: true,
};

function RecurringTransactions() {
  const [recurring, setRecurring] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRecurring = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("recurring-transactions/");
      const data = response.data;

      setRecurring(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load recurring transactions. Check that your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecurring();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (Number(form.amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    if (form.next_due_date < form.start_date) {
      setError("Next due date cannot be before the start date.");
      return;
    }

    if (form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be before the start date.");
      return;
    }

    if (form.end_date && form.next_due_date > form.end_date) {
      setError("Next due date cannot be after the end date.");
      return;
    }

    const payload = {
      ...form,
      amount: Number(form.amount).toFixed(2),
      end_date: form.end_date || null,
    };

    try {
      setSaving(true);

      await api.post("recurring-transactions/", payload);

      setMessage("Recurring transaction created successfully.");
      setForm(initialForm);
      setShowForm(false);

      await loadRecurring();
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        typeof responseData === "object"
          ? Object.values(responseData).flat().join(" ")
          : "Unable to create recurring transaction."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`recurring-transactions/${item.id}/`, {
        is_active: !item.is_active,
      });

      setMessage(
        item.is_active
          ? "Recurring transaction paused."
          : "Recurring transaction activated."
      );

      await loadRecurring();
    } catch {
      setError("Unable to update this recurring transaction.");
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete recurring rule "${item.title}"? This will not delete transactions already generated.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`recurring-transactions/${item.id}/`);

      setMessage("Recurring rule deleted.");
      await loadRecurring();
    } catch {
      setError("Unable to delete this recurring rule.");
    }
  };

  const handleGenerate = async () => {
    const confirmed = window.confirm(
      "Generate all transactions currently due? This will add them to your transaction history."
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      setGenerating(true);

      const response = await api.post(
        "recurring-transactions/generate-due/"
      );

      setMessage(
        `${response.data.generated_count} transaction(s) generated.`
      );

      await loadRecurring();
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to generate due transactions."
      );
    } finally {
      setGenerating(false);
    }
  };

  const activeCount = recurring.filter((item) => item.is_active).length;

  return (
    <div className="recurring-page">
      <header className="recurring-header">
        <div>
          <p className="recurring-eyebrow">FINANCIAL AUTOMATION</p>
          <h1>Recurring Transactions</h1>
          <p className="recurring-subtitle">
            Manage regular income and expenses in one place.
          </p>
        </div>

        <div className="recurring-header-actions">
          <button
            className="recurring-secondary-button"
            onClick={handleGenerate}
            disabled={generating}
          >
            <RefreshCw size={17} />
            {generating ? "Generating..." : "Generate Due"}
          </button>

          <button
            className="recurring-primary-button"
            onClick={() => {
              setShowForm((previous) => !previous);
              setError("");
              setMessage("");
            }}
          >
            <Plus size={18} />
            Add Recurring
          </button>
        </div>
      </header>

      {error && <div className="recurring-alert error">{error}</div>}
      {message && <div className="recurring-alert success">{message}</div>}

      <section className="recurring-summary">
        <div className="recurring-summary-card">
          <div className="recurring-summary-icon">
            <Repeat size={21} />
          </div>
          <div>
            <span>Total Rules</span>
            <strong>{recurring.length}</strong>
          </div>
        </div>

        <div className="recurring-summary-card">
          <div className="recurring-summary-icon active-icon">
            <Play size={21} />
          </div>
          <div>
            <span>Active Rules</span>
            <strong>{activeCount}</strong>
          </div>
        </div>
      </section>

      {showForm && (
        <section className="recurring-form-panel">
          <div className="recurring-form-heading">
            <h2>Create Recurring Rule</h2>
            <p>Set up a regular income or expense.</p>
          </div>

          <form onSubmit={handleSubmit} className="recurring-form">
            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Monthly Rent"
                maxLength={150}
                required
              />
            </label>

            <label>
              Transaction Type
              <select
                name="transaction_type"
                value={form.transaction_type}
                onChange={handleChange}
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </label>

            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="SALARY">Salary</option>
                <option value="BUSINESS">Business</option>
                <option value="INVESTMENT">Investment</option>
                <option value="FOOD">Food</option>
                <option value="SHOPPING">Shopping</option>
                <option value="TRAVEL">Travel</option>
                <option value="BILLS">Bills</option>
                <option value="HEALTH">Health</option>
                <option value="EDUCATION">Education</option>
                <option value="ENTERTAINMENT">Entertainment</option>
                <option value="RENT">Rent</option>
                <option value="OTHER">Other</option>
              </select>
            </label>

            <label>
              Amount (₹)
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="15000"
                required
              />
            </label>

            <label>
              Frequency
              <select
                name="frequency"
                value={form.frequency}
                onChange={handleChange}
              >
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </label>

            <label>
              Payment Method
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
            </label>

            <label>
              Start Date
              <input
                name="start_date"
                type="date"
                value={form.start_date}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Next Due Date
              <input
                name="next_due_date"
                type="date"
                value={form.next_due_date}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              End Date (optional)
              <input
                name="end_date"
                type="date"
                value={form.end_date}
                onChange={handleChange}
              />
            </label>

            <label className="recurring-full-field">
              Description (optional)
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add a note..."
                rows="3"
              />
            </label>

            <div className="recurring-form-actions recurring-full-field">
              <button
                type="button"
                className="recurring-secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="recurring-primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Recurring Rule"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="recurring-list-panel">
        <div className="recurring-list-heading">
          <div>
            <h2>Your Recurring Rules</h2>
            <p>Rules are processed when you click Generate Due.</p>
          </div>

          <button
            className="recurring-refresh-button"
            onClick={loadRecurring}
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <div className="recurring-empty">
            Loading recurring transactions...
          </div>
        ) : recurring.length === 0 ? (
          <div className="recurring-empty">
            <Wallet size={35} />
            <h3>No recurring rules yet</h3>
            <p>Add your salary, rent, bills, or subscriptions.</p>
          </div>
        ) : (
          <div className="recurring-table-wrap">
            <table className="recurring-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Frequency</th>
                  <th>Amount</th>
                  <th>Next Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {recurring.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="recurring-item-title">
                        <strong>{item.title}</strong>
                        <span>
                          {formatCategory(item.category)} ·{" "}
                          {item.transaction_type}
                        </span>
                      </div>
                    </td>

                    <td>
                      {item.frequency.charAt(0) +
                        item.frequency.slice(1).toLowerCase()}
                    </td>

                    <td
                      className={
                        item.transaction_type === "INCOME"
                          ? "recurring-income"
                          : "recurring-expense"
                      }
                    >
                      {formatCurrency(item.amount)}
                    </td>

                    <td>
                      <span className="recurring-date">
                        <CalendarDays size={15} />
                        {formatDate(item.next_due_date)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`recurring-status ${
                          item.is_active ? "status-active" : "status-paused"
                        }`}
                      >
                        {item.is_active ? "Active" : "Paused"}
                      </span>
                    </td>

                    <td>
                      <div className="recurring-row-actions">
                        <button
                          className="recurring-action-button"
                          onClick={() => handleToggle(item)}
                          title={item.is_active ? "Pause rule" : "Activate rule"}
                        >
                          {item.is_active ? (
                            <Pause size={16} />
                          ) : (
                            <Play size={16} />
                          )}
                        </button>

                        <button
                          className="recurring-action-button delete-action"
                          onClick={() => handleDelete(item)}
                          title="Delete rule"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default RecurringTransactions;
