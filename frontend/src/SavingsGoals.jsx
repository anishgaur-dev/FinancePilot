
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Target,
  Pencil,
  Trash2,
  X,
  Wallet,
  TrendingUp,
  CheckCircle,
  PiggyBank,
  IndianRupee,
} from "lucide-react";

import api from "./api";
import "./SavingsGoals.css";

const emptyForm = {
  title: "",
  description: "",
  target_amount: "",
  saved_amount: "0",
  deadline: "",
  status: "ACTIVE",
};

function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [savingGoal, setSavingGoal] = useState(null);
  const [savingAmount, setSavingAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchGoals = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("goals/");
      setGoals(Array.isArray(response.data) ? response.data : response.data.results || []);
      setError("");
    } catch (err) {
      setError("Unable to load savings goals. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const openAddForm = () => {
    setEditingGoal(null);
    setFormData(emptyForm);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const openEditForm = (goal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title || "",
      description: goal.description || "",
      target_amount: goal.target_amount || "",
      saved_amount: goal.saved_amount || "0",
      deadline: goal.deadline || "",
      status: goal.status || "ACTIVE",
    });
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const payload = {
        ...formData,
        target_amount: Number(formData.target_amount),
        saved_amount: Number(formData.saved_amount),
        deadline: formData.deadline || null,
      };

      if (editingGoal) {
        await api.put(`goals/${editingGoal.id}/`, payload);
        setMessage("Savings goal updated successfully!");
      } else {
        await api.post("goals/", payload);
        setMessage("Savings goal created successfully!");
      }

      setShowForm(false);
      setEditingGoal(null);
      setFormData(emptyForm);
      await fetchGoals();
    } catch (err) {
      const responseData = err.response?.data;
      setError(
        responseData
          ? Object.values(responseData).flat().join(" ")
          : "Unable to save your goal. Please try again."
      );
    }
  };

  const handleDelete = async (goalId) => {
    if (!window.confirm("Are you sure you want to delete this savings goal?")) {
      return;
    }

    try {
      await api.delete(`goals/${goalId}/`);
      setMessage("Savings goal deleted successfully!");
      await fetchGoals();
    } catch (err) {
      setError("Unable to delete this goal.");
    }
  };

  const handleAddSavings = async (goalId) => {
    const amount = Number(savingAmount);

    if (!amount || amount <= 0) {
      setError("Please enter a valid savings amount.");
      return;
    }

    try {
      await api.post(`goals/${goalId}/add_savings/`, {
        amount: amount,
      });

      setMessage("Savings added successfully!");
      setSavingGoal(null);
      setSavingAmount("");
      setError("");
      await fetchGoals();
    } catch (err) {
      const responseData = err.response?.data;
      setError(
        responseData
          ? Object.values(responseData).flat().join(" ")
          : "Unable to add savings. Please try again."
      );
    }
  };

  const totalTarget = goals.reduce(
    (total, goal) => total + Number(goal.target_amount || 0),
    0
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.saved_amount || 0),
    0
  );

  const completedGoals = goals.filter(
    (goal) => goal.status === "COMPLETED"
  ).length;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  if (loading) {
    return <div className="goals-loading">Loading savings goals...</div>;
  }

  return (
    <div className="savings-goals-page">
      <div className="goals-header">
        <div>
          <p className="goals-eyebrow">YOUR FINANCIAL FUTURE</p>
          <h1>Savings Goals</h1>
          <p className="goals-subtitle">
            Set targets, track your progress, and make your dreams happen.
          </p>
        </div>

        <button className="goal-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Create Goal
        </button>
      </div>

      {message && <div className="goal-success">{message}</div>}
      {error && <div className="goal-error">{error}</div>}

      <div className="goals-summary-grid">
        <div className="goal-summary-card">
          <div className="goal-summary-icon purple">
            <Target size={21} />
          </div>
          <p>Total Target</p>
          <h2>{formatCurrency(totalTarget)}</h2>
        </div>

        <div className="goal-summary-card">
          <div className="goal-summary-icon green">
            <PiggyBank size={21} />
          </div>
          <p>Total Saved</p>
          <h2>{formatCurrency(totalSaved)}</h2>
        </div>

        <div className="goal-summary-card">
          <div className="goal-summary-icon blue">
            <TrendingUp size={21} />
          </div>
          <p>Remaining</p>
          <h2>{formatCurrency(Math.max(totalTarget - totalSaved, 0))}</h2>
        </div>

        <div className="goal-summary-card">
          <div className="goal-summary-icon orange">
            <CheckCircle size={21} />
          </div>
          <p>Completed Goals</p>
          <h2>{completedGoals} / {goals.length}</h2>
        </div>
      </div>

      <div className="goals-section-heading">
        <div>
          <h2>Your Goals</h2>
          <p>Keep moving closer to your financial milestones.</p>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="goals-empty">
          <Target size={42} />
          <h3>No savings goals yet</h3>
          <p>Create your first goal and start building your savings.</p>
          <button className="goal-primary-btn" onClick={openAddForm}>
            <Plus size={18} />
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const target = Number(goal.target_amount || 0);
            const saved = Number(goal.saved_amount || 0);
            const remaining = Number(
              goal.remaining_amount ?? Math.max(target - saved, 0)
            );
            const progress = Math.min(
              Number(
                goal.progress_percentage ??
                (target > 0 ? (saved / target) * 100 : 0)
              ),
              100
            );

            return (
              <div className="goal-card" key={goal.id}>
                <div className="goal-card-top">
                  <div className="goal-card-icon">
                    <Target size={23} />
                  </div>

                  <div className="goal-card-actions">
                    <button
                      title="Edit goal"
                      onClick={() => openEditForm(goal)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      title="Delete goal"
                      onClick={() => handleDelete(goal.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{goal.title}</h3>
                <p className="goal-description">
                  {goal.description || "Keep saving towards your target."}
                </p>

                <div className="goal-amount-row">
                  <div>
                    <span>Saved Amount</span>
                    <h2>{formatCurrency(saved)}</h2>
                  </div>
                  <div className="goal-target">
                    <span>Target</span>
                    <h3>{formatCurrency(target)}</h3>
                  </div>
                </div>

                <div className="goal-progress-label">
                  <span>Progress</span>
                  <strong>{progress.toFixed(1)}%</strong>
                </div>

                <div className="goal-progress-track">
                  <div
                    className="goal-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="goal-remaining">
                  <span>Remaining</span>
                  <strong>{formatCurrency(remaining)}</strong>
                </div>

                <div className="goal-card-footer">
                  <span className={`goal-status ${goal.status?.toLowerCase()}`}>
                    {goal.status}
                  </span>
                  {goal.deadline && (
                    <span className="goal-deadline">
                      Due: {goal.deadline}
                    </span>
                  )}
                </div>

                {goal.status !== "COMPLETED" && (
                  <button
                    className="goal-add-savings-btn"
                    onClick={() => {
                      setSavingGoal(goal.id);
                      setSavingAmount("");
                      setError("");
                    }}
                  >
                    <Plus size={17} />
                    Add Savings
                  </button>
                )}

                {savingGoal === goal.id && (
                  <div className="add-savings-panel">
                    <label>Add amount</label>
                    <div className="add-savings-input">
                      <IndianRupee size={17} />
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="Enter amount"
                        value={savingAmount}
                        onChange={(event) =>
                          setSavingAmount(event.target.value)
                        }
                      />
                    </div>

                    <div className="add-savings-actions">
                      <button
                        onClick={() => handleAddSavings(goal.id)}
                      >
                        Save Amount
                      </button>
                      <button
                        onClick={() => {
                          setSavingGoal(null);
                          setSavingAmount("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="goal-modal-overlay">
          <div className="goal-modal">
            <div className="goal-modal-header">
              <div>
                <h2>{editingGoal ? "Edit Goal" : "Create Savings Goal"}</h2>
                <p>Define your next financial milestone.</p>
              </div>
              <button
                className="goal-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Goal Name</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: New Laptop"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="What are you saving for?"
              />

              <div className="goal-form-row">
                <div>
                  <label>Target Amount (₹)</label>
                  <input
                    type="number"
                    name="target_amount"
                    min="0.01"
                    step="0.01"
                    value={formData.target_amount}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Already Saved (₹)</label>
                  <input
                    type="number"
                    name="saved_amount"
                    min="0"
                    step="0.01"
                    value={formData.saved_amount}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <label>Target Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
              />

              {editingGoal && (
                <>
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PAUSED">Paused</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </>
              )}

              <div className="goal-modal-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="goal-primary-btn">
                  {editingGoal ? "Update Goal" : "Create Goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavingsGoals;
