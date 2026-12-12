import { useState, useEffect } from "react";

function Education() {
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const isAdmin = role === "admin";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [qualifications, setQualifications] = useState([]);
  const [editingQual, setEditingQual] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    firstname: "",
    lastname: "",
    email: "",
    completion: "",
    description: "",
  });
  const [editErrors, setEditErrors] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [editApiError, setEditApiError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setError("Session expired. Please sign in again.");
  };

  useEffect(() => {
    fetchQualifications();
  }, []);

  const fetchQualifications = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/qualifications`, {
        headers: { ...getAuthHeaders() },
      });
      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setQualifications(Array.isArray(data) ? data : []);
      } else {
        setError(data.message || "Failed to load qualifications");
      }
    } catch (err) {
      setError(err.message || "Failed to load qualifications");
    } finally {
      setLoading(false);
    }
  };

  const deleteQualification = async (id) => {
    if (!window.confirm("Are you sure you want to delete this qualification?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/qualifications/${id}`, {
        method: "DELETE",
        headers: { ...getAuthHeaders() },
      });
      if (response.status === 401) {
        handleUnauthorized();
        setLoading(false);
        return;
      }
      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Failed to delete qualification");
        setLoading(false);
        return;
      }
      await fetchQualifications();
    } catch (err) {
      setError(err.message || "Network error. Please try again.");
      setLoading(false);
    }
  };

  const startEdit = (q) => {
    setEditFormData({
      title: q.title || "",
      firstname: q.firstname || "",
      lastname: q.lastname || "",
      email: q.email || "",
      completion: q.completion || "",
      description: q.description || "",
    });
    setEditErrors({});
    setEditApiError(null);
    setEditingQual(q._id || q.id);
    window.scrollTo(0, 0);
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
    if (editErrors[name]) {
      setEditErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (editApiError) setEditApiError(null);
  };

  const validateEdit = () => {
    const newErrors = {};
    if (!editFormData.title.trim()) newErrors.title = "Title is required.";
    if (!editFormData.firstname.trim()) newErrors.firstname = "First name is required.";
    if (!editFormData.lastname.trim()) newErrors.lastname = "Last name is required.";
    if (!editFormData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editFormData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!editFormData.completion) newErrors.completion = "Completion date is required.";
    if (!editFormData.description.trim()) newErrors.description = "Description is required.";
    return newErrors;
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    const validationErrors = validateEdit();
    if (Object.keys(validationErrors).length > 0) {
      setEditErrors(validationErrors);
      return;
    }
    setEditLoading(true);
    setEditApiError(null);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/qualifications/${editingQual}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({
          title: editFormData.title,
          firstname: editFormData.firstname,
          lastname: editFormData.lastname,
          email: editFormData.email,
          completion: editFormData.completion,
          description: editFormData.description,
        }),
      });
      if (response.status === 401) {
        handleUnauthorized();
        setEditLoading(false);
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setEditApiError(data.message || "Failed to update qualification");
        setEditLoading(false);
        return;
      }
      cancelEdit();
      await fetchQualifications();
    } catch (err) {
      setEditApiError(err.message || "Network error. Please try again.");
    } finally {
      setEditLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingQual(null);
    setEditFormData({ title: "", firstname: "", lastname: "", email: "", completion: "", description: "" });
    setEditErrors({});
    setEditApiError(null);
  };

  return (
    <main>
      <h1 className="page-heading">My Education</h1>

      <p className="page-sub">
        My academic journey and professional development.
      </p>

      {/* Timeline of qualifications */}
      <ul className="timeline">
        <li>
          <h2>
            Software Engineering Technology – Artificial Intelligence
            (Co-op) Advanced Diploma
          </h2>

          <p className="when">
            September 2025 – Present · Centennial College, Toronto, Ontario
          </p>

          <p>
            I am currently studying Software Engineering Technology –
            Artificial Intelligence at Centennial College. The program has
            provided me with knowledge and practical experience in programming,
            web development, software engineering, databases, and artificial
            intelligence.
          </p>

          <p>
            <strong>GPA:</strong> 4.12 / 4.5 (A)
          </p>

          <div className="chips">
            <span className="chip">Python Programming</span>
            <span className="chip">Unix/Linux OS</span>
            <span className="chip">Database Concepts (SQL)</span>
            <span className="chip">C# Programming</span>
            <span className="chip">Web Interface Design</span>
            <span className="chip">Client-Side Web Development</span>
            <span className="chip">Java Programming</span>
            <span className="chip">
              Software Engineering Fundamentals
            </span>
            <span className="chip">
              Software Requirements Engineering
            </span>
            <span className="chip">AI Systems Design</span>
            <span className="chip">Web Application Development</span>
            <span className="chip">
              Statistics &amp; Discrete Mathematics
            </span>
          </div>
        </li>

        <li>
          <h2>
            Bachelor of Business Administration – Finance (Partial Completion)
          </h2>

          <p className="when">
            2020 – 2022 · Independent University, Bangladesh, Dhaka
          </p>

          <p>
            I completed two years of coursework toward a four-year Bachelor of
            Business Administration program with a focus on Finance.
          </p>

          <p>
            <strong>Qualification:</strong> Partial Completion
          </p>
        </li>
      </ul>

      {/* Community & volunteer experience */}
      <section className="panel volunteer">
        <h2>Volunteer &amp; Community Experience</h2>

        <ul>
          <li>
            <span className="years">2016 – 2019</span>
            <span className="role">
              Computer Lab &amp; Academic Support Volunteer
            </span>
            <br />
            Dinajpur Govt. Girls' High School and Dinajpur Govt. College,
            Bangladesh
          </li>

          <li>
            <span className="years">2019 – 2023</span>
            <span className="role">
              Private Tutor — Mathematics, ICT &amp; Physics
            </span>
            <br />
            Bangladesh
          </li>

          <li>
            <span className="years">2017 – 2019</span>
            <span className="role">
              Blood Donation &amp; Community Support Volunteer
            </span>
            <br />
            Dinajpur, Bangladesh
          </li>

          <li>
            <span className="years">2020 – 2022</span>
            <span className="role">University Event Volunteer</span>
            <br />
            Independent University, Bangladesh, Dhaka
          </li>
        </ul>
      </section>

      {/* Submitted qualifications from backend API */}
      {loading ? (
        <p>Loading qualifications...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : editingQual ? (
        <section className="panel form-panel">
          <h2>Edit Qualification</h2>
          {editApiError && <div className="error" style={{ marginBottom: "12px" }}>{editApiError}</div>}
          <form onSubmit={saveEdit}>
            <div className="two-col">
              <div className="field">
                <label htmlFor="editTitle">Title *</label>
                <input
                  type="text"
                  id="editTitle"
                  name="title"
                  value={editFormData.title}
                  onChange={handleEditChange}
                  required
                />
                {editErrors.title && <span className="error">{editErrors.title}</span>}
              </div>
              <div className="field">
                <label htmlFor="editFirstname">First Name *</label>
                <input
                  type="text"
                  id="editFirstname"
                  name="firstname"
                  value={editFormData.firstname}
                  onChange={handleEditChange}
                  required
                />
                {editErrors.firstname && <span className="error">{editErrors.firstname}</span>}
              </div>
            </div>
            <div className="two-col">
              <div className="field">
                <label htmlFor="editLastname">Last Name *</label>
                <input
                  type="text"
                  id="editLastname"
                  name="lastname"
                  value={editFormData.lastname}
                  onChange={handleEditChange}
                  required
                />
                {editErrors.lastname && <span className="error">{editErrors.lastname}</span>}
              </div>
              <div className="field">
                <label htmlFor="editEmail">Email *</label>
                <input
                  type="email"
                  id="editEmail"
                  name="email"
                  value={editFormData.email}
                  onChange={handleEditChange}
                  required
                />
                {editErrors.email && <span className="error">{editErrors.email}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="editCompletion">Completion Date *</label>
              <input
                type="date"
                id="editCompletion"
                name="completion"
                value={editFormData.completion}
                onChange={handleEditChange}
                required
              />
              {editErrors.completion && <span className="error">{editErrors.completion}</span>}
            </div>
            <div className="field">
              <label htmlFor="editDescription">Description *</label>
              <textarea
                id="editDescription"
                name="description"
                value={editFormData.description}
                onChange={handleEditChange}
                rows="4"
                required
              />
              {editErrors.description && <span className="error">{editErrors.description}</span>}
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <button type="submit" className="btn btn-solid" disabled={editLoading}>
                {editLoading ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" onClick={cancelEdit} className="btn btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : qualifications.length > 0 ? (
        <section className="panel form-panel">
          <h2>Submitted Qualifications</h2>
          <div className="submitted-quals">
            {qualifications.map((q) => (
              <article key={q._id || q.id} className="qual-card">
                <div className="qual-info">
                  <span className="badge">Submitted</span>
                  <h2>{q.title}</h2>
                  <p>
                    <strong>Submitted by:</strong> {q.firstname} {q.lastname}
                  </p>
                  <p><strong>Email:</strong> {q.email}</p>
                  <p><strong>Completion:</strong> {q.completion}</p>
                  <p>{q.description}</p>
                </div>
                {isAdmin && (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      type="button"
                      onClick={() => startEdit(q)}
                      className="btn btn-ghost"
                      style={{ padding: "6px 16px", fontSize: "0.85rem" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteQualification(q._id || q.id)}
                      className="btn btn-ghost"
                      style={{
                        padding: "6px 16px",
                        fontSize: "0.85rem",
                        color: "#c0392b",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      ) : (
        <p>No qualifications submitted yet.</p>
      )}
    </main>
  );
}

export default Education;