
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Trash2,
  Pencil,
  Wallet,
  AlertTriangle,
  Bell,
} from "lucide-react";
import api from "./api";
import "./Budgets.css";

const categories = [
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

const currentDate = new Date();

const emptyForm = {
  category: "FOOD",
  amount: "",
  month: currentDate.getMonth() + 1,
  year: currentDate.getFullYear(),
};

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("budgets/");
      const items = response.data;
      const list = Array.isArray(items) ? items : items.results || [];

      const detailedBudgets = await Promise.all(
        list.map(async (budget) => {
          try {
            const progress = await api.get(
              `budgets/${budget.id}/progress/`
            );

            return { ...budget, progress: progress.data };
          } catch {
            return { ...budget, progress: null };
          }
        })
      );

      setBudgets(detailedBudgets);

      // Fetch budget alerts without affecting existing budget loading.
      try {
        const alertResponse = await api.get("budgets/alerts/");
        setAlerts(alertResponse.data.alerts || []);
      } catch {
        setAlerts([]);
      }
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your session has expired. Please log in again."
          : "Unable to load budgets. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (budget) => {
    setEditingId(budget.id);
    setForm({
      category: budget.category,
      amount: budget.amount,
      month: budget.month,
      year: budget.year,
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      category: form.category,
      amount: form.amount,
      month: Number(form.month),
      year: Number(form.year),
    };

    try {
      if (editingId) {
        await api.put(`budgets/${editingId}/`, payload);
        setSuccess("Budget updated successfully.");
      } else {
        await api.post("budgets/", payload);
        setSuccess("Budget created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchBudgets();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data
          ? JSON.stringify(data)
          : "Could not save budget. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this budget?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`budgets/${id}/`);
      setSuccess("Budget deleted successfully.");
      await fetchBudgets();
    } catch {
      setError("Could not delete this budget.");
    }
  };

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const getProgress = (budget) => {
    const data = budget.progress || {};
    const spent = Number(data.spent ?? data.total_spent ?? 0);
    const limit = Number(budget.amount || 0);

    const percentage =
      limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;

    return { spent, limit, percentage, data };
  };

  return (
    <div className="budgets-page">
      <div className="budgets-header">
        <div>
          <span className="budgets-eyebrow">FINANCIAL PLANNING</span>
          <h1>My Budgets</h1>
          <p>Set spending limits and stay in control of your money.</p>
        </div>

        <button className="budget-add-btn" onClick={openAddForm}>
          <Plus size={18} /> Add Budget
        </button>
      </div>

      {error && <div className="budget-message error">{error}</div>}
      {success && <div className="budget-message success">{success}</div>}

      {/* Budget Alerts */}
      {!loading && alerts.length > 0 && (
        <section className="budget-alerts-section">
          <div className="budget-alerts-heading">
            <div className="budget-alerts-icon">
              <Bell size={20} />
            </div>

            <div>
              <h2>Budget Alerts</h2>
              <p>
                Keep an eye on categories approaching or exceeding
                their spending limits.
              </p>
            </div>

            <span className="budget-alert-count">
              {alerts.length} {alerts.length === 1 ? "Alert" : "Alerts"}
            </span>
          </div>

          <div className="budget-alerts-list">
            {alerts.map((alert) => {
              const isExceeded =
                alert.status === "EXCEEDED" ||
                Number(alert.percentage_used ?? alert.percentage) >= 100;

              return (
                <div
                  className={`budget-alert-card ${
                    isExceeded ? "budget-alert-exceeded" : "budget-alert-warning"
                  }`}
                  key={alert.id}
                >
                  <AlertTriangle size={20} />

                  <div className="budget-alert-content">
                    <strong>
                      {alert.category.charAt(0) +
                        alert.category.slice(1).toLowerCase()}
                    </strong>

                    <p>
                      {alert.message ||
                        (isExceeded
                          ? "You have exceeded this budget."
                          : "You are approaching this budget limit.")}
                    </p>

                    <span>
                      Spent: {formatCurrency(alert.spent)} /{" "}
                      {formatCurrency(alert.amount)}
                    </span>
                  </div>

                  <span className="budget-alert-percentage">
                    {Number(
                      alert.percentage_used ?? alert.percentage ?? 0
                    ).toFixed(1)}
                    %
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {showForm && (
        <div className="budget-form-card">
          <h2>{editingId ? "Edit Budget" : "Create New Budget"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="budget-form-grid">
              <label>
                Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category.charAt(0) +
                        category.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Monthly Limit (₹)
                <input
                  type="number"
                  name="amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="e.g. 10000"
                  required
                />
              </label>

              <label>
                Month
                <select
                  name="month"
                  value={form.month}
                  onChange={handleChange}
                  required
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2000, i).toLocaleString("en-IN", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Year
                <input
                  type="number"
                  name="year"
                  min="2000"
                  max="2100"
                  value={form.year}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="budget-form-actions">
              <button
                type="button"
                className="budget-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="budget-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Budget"
                    : "Save Budget"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="budgets-section-heading">
        <div>
          <h2>Budget Overview</h2>
          <p>Track your spending against each category limit.</p>
        </div>

        <button className="budget-refresh-btn" onClick={fetchBudgets}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="budget-empty">Loading your budgets...</div>
      ) : budgets.length === 0 ? (
        <div className="budget-empty">
          <Wallet size={38} />
          <h3>No budgets created yet</h3>
          <p>Create your first monthly budget to start tracking expenses.</p>

          <button className="budget-add-btn" onClick={openAddForm}>
            <Plus size={17} /> Create Budget
          </button>
        </div>
      ) : (
        <div className="budget-grid">
          {budgets.map((budget) => {
            const { spent, limit, percentage, data } = getProgress(budget);

            const remaining = Number(
              data.remaining ??
                data.remaining_amount ??
                limit - spent
            );

            const isOver = data.over_budget ?? spent > limit;

            return (
              <div className="budget-card" key={budget.id}>
                <div className="budget-card-top">
                  <div className="budget-category-icon">
                    <Wallet size={21} />
                  </div>

                  <div className="budget-card-actions">
                    <button
                      onClick={() => openEditForm(budget)}
                      title="Edit budget"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(budget.id)}
                      title="Delete budget"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>
                  {budget.category.charAt(0) +
                    budget.category.slice(1).toLowerCase()}
                </h3>

                <p className="budget-period">
                  {new Date(2000, budget.month - 1).toLocaleString(
                    "en-IN",
                    { month: "long" }
                  )}{" "}
                  {budget.year}
                </p>

                <div className="budget-amount-row">
                  <div>
                    <span>Spent</span>
                    <strong>{formatCurrency(spent)}</strong>
                  </div>

                  <div className="budget-limit">
                    <span>Limit</span>
                    <strong>{formatCurrency(limit)}</strong>
                  </div>
                </div>

                <div className="budget-progress-track">
                  <div
                    className={`budget-progress-fill ${
                      isOver ? "over" : ""
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="budget-progress-label">
                  <span>{percentage.toFixed(1)}% used</span>

                  <span className={isOver ? "over-text" : ""}>
                    {isOver
                      ? `${formatCurrency(Math.abs(remaining))} over`
                      : `${formatCurrency(remaining)} left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Budgets;
