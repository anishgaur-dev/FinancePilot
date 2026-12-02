
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  TrendingUp,
  MoreHorizontal,
  Menu,
  LogOut,
  Repeat,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import api from "./api";
import Transactions from "./Transactions";
import Budgets from "./Budgets";
import SavingsGoals from "./SavingsGoals";
import Analytics from "./Analytics";
import RecurringTransactions from "./RecurringTransactions";
import "./App.css";

const colors = ["#8b5cf6", "#06b6d4", "#f59e0b", "#ec4899", "#22c55e"];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (date) => {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCategory = (category) =>
  (category || "OTHER")
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

function App({ onLogout }) {
  const [dashboard, setDashboard] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState(() => {
    const page = window.location.hash.replace("#", "");

    return [
      "transactions",
      "budgets",
      "savings-goals",
      "analytics",
      "recurring-transactions",
    ].includes(page)
      ? page
      : "dashboard";
  });

  useEffect(() => {
    let isActive = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [dashboardResponse, goalsResponse] = await Promise.all([
          api.get("dashboard/"),
          api.get("goals/").catch(() => ({ data: [] })),
        ]);

        if (!isActive) return;

        setDashboard(dashboardResponse.data);

        const goalsData = goalsResponse.data;

        setGoals(
          Array.isArray(goalsData)
            ? goalsData
            : goalsData.results || []
        );
      } catch (err) {
        if (!isActive) return;

        if (err.response?.status === 401) {
          setError("Your session has expired. Please log in again.");
        } else {
          setError(
            "Unable to load dashboard data. Please check that your Django server is running."
          );
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      isActive = false;
    };
  }, []);

  const overview = dashboard?.overview || {};
  const monthly = dashboard?.monthly_summary || {};
  const transactions = dashboard?.recent_transactions || [];

  const monthlyData = monthly.month
    ? [
        {
          month: monthly.month.split(" ")[0].slice(0, 3),
          income: Number(monthly.income || 0),
          expenses: Number(monthly.expenses || 0),
        },
      ]
    : [];

  const spendingTotals = {};

  transactions
    .filter((transaction) => transaction.transaction_type === "EXPENSE")
    .forEach((transaction) => {
      const category = formatCategory(transaction.category);

      spendingTotals[category] =
        (spendingTotals[category] || 0) +
        Number(transaction.amount || 0);
    });

  const spendingTotal = Object.values(spendingTotals).reduce(
    (total, amount) => total + amount,
    0
  );

  const spendingData = Object.entries(spendingTotals).map(
    ([name, value]) => ({
      name,
      value,
      percentage:
        spendingTotal > 0
          ? Math.round((value / spendingTotal) * 100)
          : 0,
    })
  );

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const navigate = (page) => {
    setActivePage(page);
    window.location.hash = page;
  };

  if (loading && activePage === "dashboard") {
    return (
      <div className="app-shell">
        <main className="main-content">
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <h2>Loading FinancePilot...</h2>
            <p style={{ marginTop: "12px", color: "#a0a7bd" }}>
              Connecting to your financial data.
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (error && activePage === "dashboard") {
    return (
      <div className="app-shell">
        <main className="main-content">
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <h2>Dashboard unavailable</h2>

            <p style={{ margin: "16px 0", color: "#f87171" }}>
              {error}
            </p>

            <button
              className="add-button"
              onClick={() => {
                if (error.includes("expired")) {
                  onLogout?.();
                } else {
                  window.location.reload();
                }
              }}
            >
              {error.includes("expired") ? "Log in again" : "Retry"}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <span>
            finance<span className="brand-highlight">Pilot</span>
          </span>
        </div>

        <div className="nav-section">
          <p className="nav-label">WORKSPACE</p>

          <button
            className={`nav-link ${activePage === "dashboard" ? "active" : ""}`}
            onClick={() => navigate("dashboard")}
          >
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button
            className={`nav-link ${activePage === "transactions" ? "active" : ""}`}
            onClick={() => navigate("transactions")}
          >
            <ArrowLeftRight size={19} /> Transactions
          </button>

          <button
            className={`nav-link ${activePage === "budgets" ? "active" : ""}`}
            onClick={() => navigate("budgets")}
          >
            <Wallet size={19} /> Budgets
          </button>

          <button
            className={`nav-link ${activePage === "savings-goals" ? "active" : ""}`}
            onClick={() => navigate("savings-goals")}
          >
            <Target size={19} /> Savings Goals
          </button>

          <button
            className={`nav-link ${activePage === "analytics" ? "active" : ""}`}
            onClick={() => navigate("analytics")}
          >
            <ChartNoAxesCombined size={19} /> Analytics
          </button>

          <button
            className={`nav-link ${
              activePage === "recurring-transactions" ? "active" : ""
            }`}
            onClick={() => navigate("recurring-transactions")}
          >
            <Repeat size={19} /> Recurring
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h3>Smart Finance</h3>
            <p>Take control of your financial future.</p>
          </div>

          <button
            className="nav-link"
            onClick={() => alert("Settings page is coming soon!")}
          >
            <Settings size={19} /> Settings
          </button>

          <div className="profile">
            <div className="avatar">AG</div>

            <div>
              <strong>Anish Gaur</strong>
              <span>Personal Account</span>
            </div>

            <button
              className="icon-button"
              onClick={onLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        {activePage === "transactions" ? (
          <Transactions />
        ) : activePage === "budgets" ? (
          <Budgets />
        ) : activePage === "savings-goals" ? (
          <SavingsGoals />
        ) : activePage === "analytics" ? (
          <Analytics />
        ) : activePage === "recurring-transactions" ? (
          <RecurringTransactions />
        ) : (
          <>
            <header className="topbar">
              <div className="mobile-brand">
                <Menu size={23} />

                <strong>
                  finance<span className="brand-highlight">Pilot</span>
                </strong>
              </div>

              <div className="welcome">
                <p>{today}</p>
                <h1>Welcome back, Anish 👋</h1>
                <span>Here's what's happening with your money.</span>
              </div>

              <div className="top-actions">
                <button className="icon-button" aria-label="Search">
                  <Search size={19} />
                </button>

                <button className="icon-button" aria-label="Notifications">
                  <Bell size={19} />
                </button>

                <button
                  className="add-button"
                  onClick={() => navigate("transactions")}
                >
                  <ArrowUpRight size={18} /> Transactions
                </button>
              </div>
            </header>

            <section className="stats-grid">
              <div className="stat-card balance-card">
                <div className="stat-top">
                  <span>Total Balance</span>
                  <div className="stat-icon purple">
                    <Wallet size={20} />
                  </div>
                </div>

                <h2>{formatCurrency(overview.balance)}</h2>

                <div className="stat-bottom">
                  <span className="positive">
                    <ArrowUpRight size={15} /> Current
                  </span>
                  <span>Income minus expenses</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Income</span>
                  <div className="stat-icon green">
                    <ArrowUpRight size={20} />
                  </div>
                </div>

                <h2>{formatCurrency(overview.total_income)}</h2>

                <div className="stat-bottom">
                  <span className="positive">Income</span>
                  <span>All recorded income</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Expenses</span>
                  <div className="stat-icon orange">
                    <ArrowDownRight size={20} />
                  </div>
                </div>

                <h2>{formatCurrency(overview.total_expenses)}</h2>

                <div className="stat-bottom">
                  <span className="negative">Expenses</span>
                  <span>All recorded expenses</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Savings Rate</span>
                  <div className="stat-icon blue">
                    <TrendingUp size={20} />
                  </div>
                </div>

                <h2>{Number(overview.savings_rate || 0).toFixed(1)}%</h2>

                <div className="stat-bottom">
                  <span className="positive">Savings</span>
                  <span>Based on recorded income</span>
                </div>
              </div>
            </section>

            <section className="content-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Financial Overview</h3>
                    <p>
                      {monthly.month || "Current month"} income and expenses
                    </p>
                  </div>
                </div>

                <div className="chart-legend">
                  <span>
                    <i className="legend-dot income-dot"></i> Income
                  </span>

                  <span>
                    <i className="legend-dot expense-dot"></i> Expenses
                  </span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <defs>
                        <linearGradient
                          id="incomeGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>

                        <linearGradient
                          id="expenseGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                        </linearGradient>
                      </defs>

                      <XAxis
                        dataKey="month"
                        stroke="#737991"
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        stroke="#737991"
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#171b2d",
                          border: "1px solid #30364d",
                          borderRadius: "12px",
                        }}
                        formatter={(value) => formatCurrency(value)}
                      />

                      <Area
                        type="monotone"
                        dataKey="income"
                        stroke="#8b5cf6"
                        fill="url(#incomeGradient)"
                        strokeWidth={3}
                      />

                      <Area
                        type="monotone"
                        dataKey="expenses"
                        stroke="#06b6d4"
                        fill="url(#expenseGradient)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel spending-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending Breakdown</h3>
                    <p>Based on recent transactions</p>
                  </div>

                  <MoreHorizontal size={21} />
                </div>

                {spendingData.length > 0 ? (
                  <>
                    <div className="donut-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={spendingData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={65}
                            outerRadius={90}
                            paddingAngle={5}
                            stroke="none"
                          >
                            {spendingData.map((entry, index) => (
                              <Cell
                                key={entry.name}
                                fill={colors[index % colors.length]}
                              />
                            ))}
                          </Pie>

                          <Tooltip
                            formatter={(value) => formatCurrency(value)}
                          />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="donut-center">
                        <strong>{formatCurrency(spendingTotal)}</strong>
                        <span>Recent expenses</span>
                      </div>
                    </div>

                    <div className="spending-legend">
                      {spendingData.map((item, index) => (
                        <div className="legend-row" key={item.name}>
                          <span>
                            <i
                              style={{
                                background: colors[index % colors.length],
                              }}
                            ></i>
                            {item.name}
                          </span>

                          <strong>{item.percentage}%</strong>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p style={{ padding: "30px 10px", color: "#a0a7bd" }}>
                    No recent expense transactions available.
                  </p>
                )}
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel transactions-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Transactions</h3>
                    <p>Your latest financial activity</p>
                  </div>

                  <button
                    className="view-link"
                    onClick={() => navigate("transactions")}
                  >
                    View all
                  </button>
                </div>

                <div className="transaction-list">
                  {transactions.length > 0 ? (
                    transactions.map((transaction) => {
                      const isIncome =
                        transaction.transaction_type === "INCOME";

                      const Icon = isIncome ? Wallet : CreditCard;

                      return (
                        <div
                          className="transaction-row"
                          key={transaction.id}
                        >
                          <div
                            className={`transaction-icon ${
                              isIncome ? "income" : "expense"
                            }`}
                          >
                            <Icon size={19} />
                          </div>

                          <div className="transaction-info">
                            <strong>{transaction.title}</strong>

                            <span>
                              {formatCategory(transaction.category)} ·{" "}
                              {formatDate(transaction.date)}
                            </span>
                          </div>

                          <strong className={isIncome ? "income" : "expense"}>
                            {isIncome ? "+" : "-"}
                            {formatCurrency(transaction.amount)}
                          </strong>
                        </div>
                      );
                    })
                  ) : (
                    <p style={{ padding: "20px", color: "#a0a7bd" }}>
                      No transactions found.
                    </p>
                  )}
                </div>
              </div>

              <div className="panel goals-panel" id="goals">
                <div className="panel-heading">
                  <div>
                    <h3>Savings Goals</h3>
                    <p>Keep moving towards your goals</p>
                  </div>

                  <Target size={21} />
                </div>

                {goals.length > 0 ? (
                  goals.map((goal) => {
                    const progress = Math.min(
                      100,
                      Number(goal.progress_percentage || 0)
                    );

                    return (
                      <div className="goal-item" key={goal.id}>
                        <div className="goal-heading">
                          <strong>{goal.title}</strong>
                          <span>{progress.toFixed(1)}%</span>
                        </div>

                        <div className="progress-track">
                          <div
                            className="progress-fill purple-fill"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>

                        <div className="goal-amount">
                          <span>
                            {formatCurrency(goal.saved_amount)} saved
                          </span>

                          <strong>
                            {formatCurrency(goal.target_amount)}
                          </strong>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p style={{ padding: "20px 0", color: "#a0a7bd" }}>
                    No savings goals found.
                  </p>
                )}

                <button
                  className="view-link"
                  onClick={() => navigate("savings-goals")}
                  style={{ marginTop: "15px" }}
                >
                  Manage savings goals
                </button>
              </div>
            </section>

            <footer className="footer">
              <span>© 2026 FinancePilot. All rights reserved.</span>
              <span>Smart money management, made simple.</span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
