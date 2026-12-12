import { useState } from "react";

function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (apiError) setApiError(null);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!formData.password) {
      newErrors.password = "Password is required.";
    }
    return newErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/users/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setApiError(data.message || "Sign in failed");
        setLoading(false);
        return;
      }
      setToken(data.token);
      localStorage.setItem("token", data.token);
      if (data.role) {
        localStorage.setItem("role", data.role);
      }
      window.dispatchEvent(new Event("auth-changed"));
      setSubmitted({ ...formData, apiResponse: data });
    } catch (err) {
      setApiError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setSubmitted(null);
  };

  return (
    <main>
      <h1 className="page-heading">Sign In</h1>
      <p className="page-sub">
        Welcome back. Please sign in to your account.
      </p>

      <section className="panel form-panel">
        <h2>Sign In Form</h2>
        {apiError && <div className="error" style={{ marginBottom: "12px" }}>{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-solid" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {token && (
          <div className="submitted">
            <h3>Signed In Successfully</h3>
            <p>
              <strong>Email:</strong> {submitted ? submitted.email : "User"}
            </p>
            <p>
              <strong>Role:</strong> {localStorage.getItem("role") || "user"}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn btn-ghost"
            >
              Sign Out
            </button>
          </div>
        )}

        {submitted && !token && (
          <div className="submitted">
            <h3>Captured SignIn Data (Frontend State)</h3>
            <p>
              <strong>Email:</strong> {submitted.email}
            </p>
            <p>
              <strong>Password:</strong> {submitted.password}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

export default SignIn;
