import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Contact() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    contactNumber: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [listLoading, setListLoading] = useState(false);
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
  };

  useEffect(() => {
    setRole(localStorage.getItem("role") || null);
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setListLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/contacts`, {
        headers: { ...getAuthHeaders() },
      });
      if (response.status === 401) {
        handleUnauthorized();
        setListLoading(false);
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setContacts(Array.isArray(data) ? data : []);
      } else {
        setApiError(data.message || "Failed to load contacts");
      }
    } catch (err) {
      setApiError(err.message || "Network error. Please try again.");
    } finally {
      setListLoading(false);
    }
  };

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

  const handleEdit = (c) => {
    setFormData({
      firstName: c.firstname || "",
      lastName: c.lastname || "",
      email: c.email || "",
      contactNumber: c.contactNumber || "",
      message: "",
    });
    setEditingId(c._id || c.id);
    window.scrollTo(0, 0);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = "Contact number is required.";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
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
      if (editingId) {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/contacts/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({
            firstname: formData.firstName,
            lastname: formData.lastName,
            email: formData.email,
            contactNumber: formData.contactNumber,
          }),
        });
        const data = await response.json();
        if (response.status === 401) {
          handleUnauthorized();
          setLoading(false);
          return;
        }
        if (!response.ok) {
          setApiError(data.message || "Failed to update contact");
          setLoading(false);
          return;
        }
        setEditingId(null);
        setSubmitted({ ...formData, apiResponse: data });
      } else {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/contacts`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({
            firstname: formData.firstName,
            lastname: formData.lastName,
            email: formData.email,
            contactNumber: formData.contactNumber,
          }),
        });
        const data = await response.json();
        if (response.status === 401) {
          handleUnauthorized();
          setLoading(false);
          return;
        }
        if (!response.ok) {
          setApiError(data.message || "Failed to send message");
          setLoading(false);
          return;
        }
        setSubmitted({ ...formData, apiResponse: data });
      }
      await fetchContacts();
    } catch (err) {
      setApiError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/contacts/${id}`, {
        method: "DELETE",
        headers: { ...getAuthHeaders() },
      });
      if (response.status === 401) {
        handleUnauthorized();
        setLoading(false);
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setApiError(data.message || "Failed to delete contact");
        setLoading(false);
        return;
      }
      await fetchContacts();
    } catch (err) {
      setApiError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      firstName: "",
      lastName: "",
      contactNumber: "",
      email: "",
      message: "",
    });
    setErrors({});
  };

  return (
    <main>
      <h1 className="page-heading">Get In Touch</h1>

      <p className="page-sub">
        Thank you for visiting my portfolio. If you would like to learn more
        about my projects, education, or technical skills, feel free to get in
        touch with me. I welcome the opportunity to connect and communicate
        about software development, web development, artificial intelligence,
        and technology-related projects.
      </p>

      {/* Contact information strip */}
      <section className="contact-strip">
        <h2>Contact Information</h2>

        <div className="item">
          <span className="label">Name</span>
          <strong>Shumaya Jannat Hera</strong>
        </div>

        <div className="item">
          <span className="label">Location</span>
          <strong>Toronto, Ontario</strong>
        </div>

        <div className="item">
          <span className="label">Phone</span>
          <a href="tel:4374454787">437-445-4787</a>
        </div>

        <div className="item">
          <span className="label">Email</span>
          <a href="mailto:mhera@my.centennialcollege.ca">
            mhera@my.centennialcollege.ca
          </a>
        </div>
      </section>

      {/* Interactive message form */}
      <section className="panel form-panel">
        <h2>Send Me a Message</h2>
        {apiError && <div className="error" style={{ marginBottom: "12px" }}>{apiError}</div>}

        <form id="message-form" onSubmit={handleSubmit}>
          {editingId && (
            <div style={{ marginBottom: "12px", display: "flex", gap: "8px", alignItems: "center" }}>
              <button type="button" onClick={cancelEdit} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: "0.9rem" }}>
                Cancel Edit
              </button>
              <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Editing contact — changes will update the existing record.</span>
            </div>
          )}
          <div className="two-col">
            <div className="field">
              <label htmlFor="firstName">First Name *</label>

              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
              />
              {errors.firstName && (
                <span className="error">{errors.firstName}</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="lastName">Last Name *</label>

              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
              />
              {errors.lastName && (
                <span className="error">{errors.lastName}</span>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="contactNumber">Contact Number *</label>

            <input
              type="tel"
              id="contactNumber"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
            />
            {errors.contactNumber && (
              <span className="error">{errors.contactNumber}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="email">Email Address *</label>

            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="message">Message *</label>

            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows="5"
            />
            {errors.message && <span className="error">{errors.message}</span>}
          </div>

          <button type="submit" className="btn btn-solid" disabled={loading}>
            {loading ? (editingId ? "Updating..." : "Sending...") : editingId ? "Update Contact" : "Send Message"}
          </button>
        </form>

        {submitted && (
          <div className="submitted">
            <h3>Captured Message Data (Frontend State)</h3>
            <p>
              <strong>First Name:</strong> {submitted.firstName}
            </p>
            <p>
              <strong>Last Name:</strong> {submitted.lastName}
            </p>
            <p>
              <strong>Contact Number:</strong> {submitted.contactNumber}
            </p>
            <p>
              <strong>Email:</strong> {submitted.email}
            </p>
            <p>
              <strong>Message:</strong> {submitted.message}
            </p>
            <p>
              <strong>Server Response:</strong>{" "}
              {submitted.apiResponse.message || "Message sent successfully"}
            </p>
          </div>
        )}

      {/* All Contacts List (CRUD) */}
      {listLoading ? (
        <p>Loading contacts...</p>
      ) : contacts.length > 0 ? (
        <section className="panel form-panel">
          <h2>All Contacts</h2>
          <ul className="entry-list">
            {contacts.map((c) => (
              <li key={c._id || c.id} className="entry-item">
                <div>
                  <strong>{c.firstname} {c.lastname}</strong>
                  <p><strong>Email:</strong> {c.email}</p>
                  {c.contactNumber && <p><strong>Phone:</strong> {c.contactNumber}</p>}
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleEdit(c)}
                        className="btn btn-ghost"
                        style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c._id || c.id)}
                        className="btn btn-ghost"
                        style={{ padding: "6px 12px", fontSize: "0.85rem", color: "#c0392b" }}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          {isAdmin ? (
            <p>No contacts found.</p>
          ) : (
            <section className="panel form-panel">
              <h2>Contact Form (Admin Only)</h2>
              <p>Please sign in as an admin to send a message.</p>
            </section>
          )}
        </>
      )}
      </section>
    </main>
  );
}

export default Contact;