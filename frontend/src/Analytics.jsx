
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  BrainCircuit,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Info,
  Target,
  Sparkles,
  Download,
  CalendarDays,
} from "lucide-react";

import api from "./api";
import "./Analytics.css";

const COLORS = [
  "#8b5cf6",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
  "#f97316",
  "#6366f1",
  "#14b8a6",
  "#ef4444",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

function Analytics() {
  const currentDate = new Date();

  const [data, setData] = useState({
    monthly_trends: [],
    expense_categories: [],
    spending_insights: {
      total_income: 0,
      total_expenses: 0,
      total_savings: 0,
      savings_rate: 0,
      average_monthly_expenses: 0,
      insights: [],
    },
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth() + 1
  );

  const [selectedYear, setSelectedYear] = useState(
    currentDate.getFullYear()
  );

  const [exporting, setExporting] = useState(false);
  const [reportError, setReportError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("dashboard/analytics/");
        setData(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load analytics. Please log in again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const handleDownloadReport = async () => {
    try {
      setExporting(true);
      setReportError("");

      const response = await api.get("reports/monthly/pdf/", {
        params: {
          month: selectedMonth,
          year: selectedYear,
        },
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `FinancePilot_Report_${selectedMonth}_${selectedYear}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      setReportError(
        "Unable to download the report. Please check your login and try again."
      );
    } finally {
      setExporting(false);
    }
  };

  const monthlyTrends = data.monthly_trends || [];
  const expenseCategories = data.expense_categories || [];

  const spendingInsights = data.spending_insights || {};
  const insights = spendingInsights.insights || [];

  const totalIncome = Number(
    spendingInsights.total_income ??
      monthlyTrends.reduce(
        (sum, item) => sum + Number(item.income || 0),
        0
      )
  );

  const totalExpenses = Number(
    spendingInsights.total_expenses ??
      monthlyTrends.reduce(
        (sum, item) => sum + Number(item.expenses || 0),
        0
      )
  );

  const totalSavings = Number(
    spendingInsights.total_savings ?? totalIncome - totalExpenses
  );

  const savingsRate = Number(
    spendingInsights.savings_rate ??
      (totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0)
  );

  const getInsightIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle size={21} />;

      case "warning":
        return <AlertTriangle size={21} />;

      default:
        return <Info size={21} />;
    }
  };

  if (loading) {
    return <div className="analytics-loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="analytics-error">{error}</div>;
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <span className="analytics-label">FINANCIAL OVERVIEW</span>
          <h1>Analytics</h1>
          <p>
            Understand your financial performance over the last 6 months.
          </p>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="analytics-stat-icon purple">
            <Wallet size={22} />
          </div>
          <span>Total Income</span>
          <h2>{formatCurrency(totalIncome)}</h2>
          <small>Last 6 months</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon red">
            <TrendingDown size={22} />
          </div>
          <span>Total Expenses</span>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <small>Last 6 months</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon green">
            <TrendingUp size={22} />
          </div>
          <span>Net Savings</span>
          <h2>{formatCurrency(totalSavings)}</h2>
          <small>Income minus expenses</small>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon blue">
            <BarChart3 size={22} />
          </div>
          <span>Savings Rate</span>
          <h2>{savingsRate.toFixed(1)}%</h2>
          <small>Across selected months</small>
        </div>
      </div>

      {/* Smart Financial Insights */}
      <div className="analytics-insights-panel">
        <div className="analytics-insights-header">
          <div className="analytics-insights-heading">
            <div className="analytics-ai-icon">
              <BrainCircuit size={25} />
            </div>

            <div>
              <span className="analytics-label">SMART ANALYSIS</span>
              <h2>Smart Financial Insights</h2>
              <p>
                Personalised observations based on your financial activity.
              </p>
            </div>
          </div>

          <div className="analytics-ai-badge">
            <Sparkles size={15} />
            Smart Insights
          </div>
        </div>

        <div className="analytics-insight-summary">
          <div>
            <span>Total Savings</span>
            <strong>{formatCurrency(totalSavings)}</strong>
          </div>

          <div>
            <span>Savings Rate</span>
            <strong>{savingsRate.toFixed(1)}%</strong>
          </div>

          <div>
            <span>Monthly Average Expenses</span>
            <strong>
              {formatCurrency(
                spendingInsights.average_monthly_expenses || 0
              )}
            </strong>
          </div>
        </div>

        <div className="analytics-insights-list">
          {insights.length > 0 ? (
            insights.map((insight, index) => (
              <div
                className={`analytics-insight-card ${insight.type || "info"}`}
                key={`${insight.title}-${index}`}
              >
                <div className="analytics-insight-icon">
                  {getInsightIcon(insight.type)}
                </div>

                <div className="analytics-insight-content">
                  <h3>{insight.title}</h3>
                  <p>{insight.message}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="analytics-empty">
              <Lightbulb size={28} />
              <p>
                Add more financial transactions to generate useful insights.
              </p>
            </div>
          )}
        </div>

        {expenseCategories.length > 0 && (
          <div className="analytics-top-category">
            <div className="analytics-top-category-icon">
              <Target size={21} />
            </div>

            <div>
              <span>Highest spending category</span>
              <h3>{expenseCategories[0].category}</h3>
              <p>
                {formatCurrency(expenseCategories[0].amount)} spent
                in the last six months.
              </p>
            </div>
          </div>
        )}

        <p className="analytics-disclaimer">
          These are automated observations based on recorded transactions,
          not professional financial advice.
        </p>
      </div>

      {/* Monthly PDF Report Download */}
      <div className="analytics-panel analytics-pdf-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Download Monthly Report</h3>
            <p>Choose a month and download your financial report as a PDF.</p>
          </div>
        </div>

        <div className="analytics-pdf-controls">
          <div className="analytics-pdf-field">
            <label htmlFor="report-month">
              <CalendarDays size={16} />
              Month
            </label>

            <select
              id="report-month"
              value={selectedMonth}
              onChange={(event) =>
                setSelectedMonth(Number(event.target.value))
              }
            >
              {MONTHS.map((month, index) => (
                <option key={month} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          <div className="analytics-pdf-field">
            <label htmlFor="report-year">Year</label>

            <select
              id="report-year"
              value={selectedYear}
              onChange={(event) =>
                setSelectedYear(Number(event.target.value))
              }
            >
              {Array.from(
                { length: 7 },
                (_, index) => currentDate.getFullYear() - 3 + index
              ).map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="analytics-pdf-button"
            onClick={handleDownloadReport}
            disabled={exporting}
          >
            <Download size={18} />
            {exporting ? "Preparing PDF..." : "Download PDF"}
          </button>
        </div>

        {reportError && (
          <p className="analytics-pdf-error">{reportError}</p>
        )}
      </div>

      {/* Monthly Charts */}
      <div className="analytics-chart-grid">
        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Income vs Expenses</h3>
              <p>Monthly financial comparison</p>
            </div>
          </div>

          {monthlyTrends.length > 0 ? (
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#293047" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis
                    stroke="#9ca3af"
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      background: "#151b2e",
                      border: "1px solid #303a55",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#8b5cf6"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#f43f5e"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="analytics-empty">No monthly data available.</p>
          )}
        </div>

        <div className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h3>Expense Breakdown</h3>
              <p>Spending by category</p>
            </div>
          </div>

          {expenseCategories.length > 0 ? (
            <>
              <div className="analytics-pie-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={4}
                    >
                      {expenseCategories.map((entry, index) => (
                        <Cell
                          key={entry.category}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                    />

                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="analytics-category-list">
                {expenseCategories.map((item, index) => (
                  <div
                    className="analytics-category-item"
                    key={item.category}
                  >
                    <div className="analytics-category-name">
                      <span
                        className="category-dot"
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      {item.category}
                    </div>

                    <strong>{formatCurrency(item.amount)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="analytics-empty">
              No expense categories available.
            </p>
          )}
        </div>
      </div>

      {/* Monthly Report Table */}
      <div className="analytics-panel analytics-monthly-panel">
        <div className="analytics-panel-heading">
          <div>
            <h3>Monthly Financial Report</h3>
            <p>Your six-month financial activity</p>
          </div>
        </div>

        <div className="analytics-table-wrapper">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Income</th>
                <th>Expenses</th>
                <th>Savings</th>
              </tr>
            </thead>

            <tbody>
              {monthlyTrends.map((item) => (
                <tr key={item.month}>
                  <td>{item.month}</td>

                  <td className="income-text">
                    {formatCurrency(item.income)}
                  </td>

                  <td className="expense-text">
                    {formatCurrency(item.expenses)}
                  </td>

                  <td
                    className={
                      item.savings >= 0
                        ? "income-text"
                        : "expense-text"
                    }
                  >
                    {formatCurrency(item.savings)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
