
import { useState } from "react";
import {
  Wallet,
  Eye,
  EyeOff,
  Lock,
  User,
  ArrowRight,
  Copy,
  FlaskConical,
} from "lucide-react";
import api from "./api";
import "./Login.css";

const DEMO_USERNAME = "anishgaur_test";
const DEMO_PASSWORD = "992341Test.";

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const useDemoAccount = () => {
    setFormData({
      username: DEMO_USERNAME,
      password: DEMO_PASSWORD,
    });
    setError("");
  };

  const copyCredential = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);

      setTimeout(() => {
        setCopiedField("");
      }, 1800);
    } catch {
      setError("Copy failed. Please select and copy the credential manually.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.username.trim() || !formData.password) {
      setError("Please enter your username and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("accounts/login/", formData);

      localStorage.setItem("access_token", response.data.access);
      localStorage.setItem("refresh_token", response.data.refresh);

      onLogin();
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid username or password.");
      } else {
        setError("Unable to connect to FinancePilot. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <Wallet size={27} />
          </div>

          <h1>
            finance<span>Pilot</span>
          </h1>
        </div>

        <div className="login-heading">
          <span className="login-tag">
            PERSONAL FINANCE MANAGEMENT
          </span>
          <h2>Welcome back!</h2>
          <p>Sign in to take control of your finances.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="username">Username</label>

            <div className="login-input-wrapper">
              <User size={18} />
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="password">Password</label>

            <div className="login-input-wrapper">
              <Lock size={18} />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Public Demo Account */}
        <div className="demo-account-card">
          <div className="demo-account-heading">
            <div className="demo-account-icon">
              <FlaskConical size={19} />
            </div>

            <div>
              <h3>Try FinancePilot</h3>
              <p>Use the demo account to explore the app.</p>
            </div>
          </div>

          <div className="demo-credential">
            <div>
              <span>Username</span>
              <strong>{DEMO_USERNAME}</strong>
            </div>

            <button
              type="button"
              onClick={() =>
                copyCredential("username", DEMO_USERNAME)
              }
              aria-label="Copy demo username"
            >
              <Copy size={15} />
              {copiedField === "username" ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="demo-credential">
            <div>
              <span>Password</span>
              <strong>{DEMO_PASSWORD}</strong>
            </div>

            <button
              type="button"
              onClick={() =>
                copyCredential("password", DEMO_PASSWORD)
              }
              aria-label="Copy demo password"
            >
              <Copy size={15} />
              {copiedField === "password" ? "Copied" : "Copy"}
            </button>
          </div>

          <button
            type="button"
            className="demo-use-button"
            onClick={useDemoAccount}
          >
            Use Demo Account
            <ArrowRight size={16} />
          </button>

          <p className="demo-account-note">
            Demo account is for testing purposes only.
          </p>
        </div>

        <div className="login-footer">
          <span>
            Secure access powered by JWT authentication
          </span>
          <p>© 2026 FinancePilot. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
