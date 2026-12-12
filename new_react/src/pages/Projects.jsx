import { useState, useEffect } from "react";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const isAdmin = role === "admin";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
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
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/projects`, {
        headers: { ...getAuthHeaders() },
      });
      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setProjects(Array.isArray(data) ? data : []);
      } else {
        setError(data.message || "Failed to load projects");
      }
    } catch (err) {
      setError(err.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/projects/${id}`, {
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
        setError(data.message || "Failed to delete project");
        setLoading(false);
        return;
      }
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Network error. Please try again.");
      setLoading(false);
    }
  };

  const startEdit = (p) => {
    setEditFormData({
      title: p.title || "",
      firstname: p.firstname || "",
      lastname: p.lastname || "",
      email: p.email || "",
      completion: p.completion || "",
      description: p.description || "",
    });
    setEditErrors({});
    setEditApiError(null);
    setEditingProject(p._id || p.id);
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
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ""}/api/projects/${editingProject}`, {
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
        setEditApiError(data.message || "Failed to update project");
        setEditLoading(false);
        return;
      }
      cancelEdit();
      await fetchProjects();
    } catch (err) {
      setEditApiError(err.message || "Network error. Please try again.");
    } finally {
      setEditLoading(false);
    }
  };

  const cancelEdit = () => {
    setEditingProject(null);
    setEditFormData({ title: "", firstname: "", lastname: "", email: "", completion: "", description: "" });
    setEditErrors({});
    setEditApiError(null);
  };

  const renderSubmittedProjects = () => {
    if (loading) return <p>Loading projects...</p>;
    if (error) return <p className="error">{error}</p>;
    if (projects.length === 0) return <p>No projects submitted yet.</p>;
    if (editingProject) return (
      <section className="panel form-panel">
        <h2>Edit Project</h2>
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
    );
    return (
      <section className="panel form-panel">
        <h2>Submitted Projects</h2>
        <div className="submitted-projects">
          {projects.map((p) => (
            <article key={p._id || p.id} className="project">
              <div className="project-media">
                <img
                  src={`${import.meta.env.BASE_URL}images/project_default.png`}
                  alt={`Submitted project: ${p.title}`}
                  loading="lazy"
                />
              </div>
              <div className="project-body">
                <span className="badge">Submitted</span>
                <h2>{p.title}</h2>
                <p>
                  <strong>Submitted by:</strong> {p.firstname} {p.lastname}
                </p>
                <p><strong>Email:</strong> {p.email}</p>
                <p><strong>Completion:</strong> {p.completion}</p>
                <p>{p.description}</p>
                {isAdmin && (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="btn btn-ghost"
                      style={{ padding: "6px 16px", fontSize: "0.85rem" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(p._id || p.id)}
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
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  };

  return (
    <main>
      <h1 className="page-heading">My Projects</h1>

      <p className="page-sub">
        Academic group and individual projects I have contributed to.
      </p>

      {/* Project 1 */}
      <article className="project">
        <div className="project-media">
          <img
            src={`${import.meta.env.BASE_URL}images/project1.jpeg`}
            alt="Smart Study Group Finder project image"
          />
        </div>

        <div className="project-body">
          <span className="badge">Group Project</span>

          <h2>Smart Study Group Finder</h2>

          <p>
            The <strong>Smart Study Group Finder</strong> is a course and
            section-based system designed to help Centennial College students
            find suitable study partners. The project focuses on helping
            students connect with other students who are taking similar
            courses or sections.
          </p>

          <p>
            The proposed system includes features such as{" "}
            <strong>
              student registration, profile creation, group searching, group
              joining, and group chat
            </strong>
            , giving students a structured way to find and communicate with
            potential study partners.
          </p>

          <p>
            <strong>My Role:</strong> I contributed to the project design,
            documentation, and explanations of major system functionalities. I
            also participated in developing and presenting the different ideas
            and system components.
          </p>

          <p>
            <strong>Outcome:</strong> The project resulted in a structured
            concept for a study-group matching system that could help students
            find suitable study partners based on their courses and sections.
          </p>
        </div>
      </article>

      {/* Project 2 */}
      <article className="project">
        <div className="project-media">
          <img
            src={`${import.meta.env.BASE_URL}images/project2.jpeg`}
            alt="AI-Enhanced Smart Library and Study System project image"
          />
        </div>

        <div className="project-body">
          <span className="badge">Group Project</span>

          <h2>AI-Enhanced Smart Library &amp; Study System</h2>

          <p>
            The{" "}
            <strong>
              AI-Enhanced Smart Library &amp; Study System
            </strong>{" "}
            builds on the concept of a study-group matching system by adding
            AI-assisted study and library-support features. The project was
            designed to provide students with additional tools to support their
            academic activities.
          </p>

          <p>
            The system includes functions for{" "}
            <strong>
              study-group creation, group joining, room booking, and resource
              recommendations
            </strong>
            , combining study-group support with library and study-related
            services.
          </p>

          <p>
            <strong>My Role:</strong> I supported software requirements
            documentation, use-case descriptions, workflow diagrams, and
            project presentation. I also contributed to organizing and
            explaining different system functionalities.
          </p>

          <p>
            <strong>Outcome:</strong> The project developed a broader study and
            library-support concept that combines group study functionality
            with room booking and resource recommendation features.
          </p>
        </div>
      </article>

      {/* Project 3 */}
      <article className="project">
        <div className="project-media">
          <img
            src={`${import.meta.env.BASE_URL}images/project3.jpeg`}
            alt="Colours of Bangladeshi Culture website screenshot"
          />
        </div>

        <div className="project-body">
          <span className="badge">Individual Web Project</span>

          <h2>Colours of Bangladeshi Culture</h2>

          <p>
            <strong>Colours of Bangladeshi Culture</strong> is an individual
            multi-page website created using <strong>HTML and CSS</strong>.
            The website presents information about different aspects of
            Bangladeshi culture, including clothing, festivals, and food.
          </p>

          <p>
            The website contains several connected pages, including{" "}
            <strong>
              Home, Cultural Topics, Contact, and Sitemap &amp; Credits
            </strong>
            . The information was organized into structured sections so
            visitors could easily navigate the different cultural topics.
          </p>

          <p>
            <strong>My Role:</strong> As an individual project, I was
            responsible for developing the website and organizing its content. I
            created the connected webpages and added internal navigation links
            between the different sections.
          </p>

          <p>
            <strong>Outcome:</strong> The project resulted in a structured
            multi-page cultural website that presents information about
            Bangladeshi clothing, festivals, and food culture in an organized
            and accessible format.
          </p>
        </div>
      </article>

      {renderSubmittedProjects()}
    </main>
  );
}

export default Projects;
