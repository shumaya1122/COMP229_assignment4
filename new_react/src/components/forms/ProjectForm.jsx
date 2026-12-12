import { useState, useEffect } from "react";

function ProjectForm() {
  const [formData, setFormData] = useState({
    title: "",
    firstname: "",
    lastname: "",
    email: "",
    completion: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const isAdmin = role === "admin";

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setApiError("Session expired. Please sign in again.");
    window.dispatchEvent(new Event("auth-changed"));
  };

  useEffect(() => {
    setRole(localStorage.getItem("role") || null);
  }, []);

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
    if (!formData.title.trim()) {
      newErrors.title = "Title is required.";
    }
    if (!formData.firstname.trim()) {
      newErrors.firstname = "First name is required.";
    }
    if (!formData.lastname.trim()) {
      newErrors.lastname = "Last name is required.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!formData.completion) {
      newErrors.completion = "Completion date is required.";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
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
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          title: formData.title,
          firstname: formData.firstname,
          lastname: formData.lastname,
          email: formData.email,
          completion: formData.completion,
          description: formData.description,
        }),
      });
      const data = await response.json();
      if (response.status === 401) {
        handleUnauthorized();
        setLoading(false);
        return;
      }
      if (!response.ok) {
        setApiError(data.message || "Failed to create project");
        setLoading(false);
        return;
      }
      setFormData({
        title: "",
        firstname: "",
        lastname: "",
        email: "",
        completion: "",
        description: "",
      });
    } catch (err) {
      setApiError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h1 className="page-heading">Project</h1>
      <p className="page-sub">
        Add your project details.
      </p>

      {isAdmin ? (
        <>
          <section className="panel form-panel">
            <h2>Project Form</h2>
            {apiError && <div className="error" style={{ marginBottom: "12px" }}>{apiError}</div>}
            <form onSubmit={handleSubmit}>
          <div className="two-col">
            <div className="field">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
              {errors.title && <span className="error">{errors.title}</span>}
            </div>

            <div className="field">
              <label htmlFor="firstname">First Name *</label>
              <input
                type="text"
                id="firstname"
                name="firstname"
                value={formData.firstname}
                onChange={handleChange}
                required
              />
              {errors.firstname && <span className="error">{errors.firstname}</span>}
            </div>
          </div>

          <div className="two-col">
            <div className="field">
              <label htmlFor="lastname">Last Name *</label>
              <input
                type="text"
                id="lastname"
                name="lastname"
                value={formData.lastname}
                onChange={handleChange}
                required
              />
              {errors.lastname && <span className="error">{errors.lastname}</span>}
            </div>

            <div className="field">
              <label htmlFor="email">Email *</label>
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
          </div>

          <div className="two-col">
            <div className="field">
              <label htmlFor="completion">Completion Date *</label>
              <input
                type="date"
                id="completion"
                name="completion"
                value={formData.completion}
                onChange={handleChange}
                required
              />
              {errors.completion && (
                <span className="error">{errors.completion}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />
              {errors.description && (
                <span className="error">{errors.description}</span>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-solid" disabled={loading}>
            {loading ? "Creating..." : "Add Project"}
          </button>
          </form>
        </section>
        </>
      ) : (
        <section className="panel form-panel">
          <h2>Project Form (Admin Only)</h2>
          <p>Please sign in as an admin to add projects.</p>
        </section>
      )}
    </main>
  );
}

export default ProjectForm;
