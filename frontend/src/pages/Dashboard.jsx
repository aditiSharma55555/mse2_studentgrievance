import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api.js";

function Dashboard({ token, logout }) {
  const navigate = useNavigate();
  const [grievances, setGrievances] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Academic",
    status: "Pending"
  });

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const fetchGrievances = async () => {
    try {
      const response = await API.get("/grievances", authConfig);
      setGrievances(response.data);
    } catch (error) {
      handleLogout();
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "Academic",
      status: "Pending"
    });
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      if (editingId) {
        const response = await API.put(`/grievances/${editingId}`, formData, authConfig);
        setMessage(response.data.message);
      } else {
        const response = await API.post("/grievances", formData, authConfig);
        setMessage(response.data.message);
      }

      resetForm();
      fetchGrievances();
    } catch (error) {
      setMessage(error.response?.data?.message || "Action failed");
    }
  };

  const handleEdit = (grievance) => {
    setEditingId(grievance._id);
    setFormData({
      title: grievance.title,
      description: grievance.description,
      category: grievance.category,
      status: grievance.status
    });
  };

  const handleDelete = async (id) => {
    try {
      const response = await API.delete(`/grievances/${id}`, authConfig);
      setMessage(response.data.message);
      fetchGrievances();
    } catch (error) {
      setMessage(error.response?.data?.message || "Delete failed");
    }
  };

  const handleSearch = async () => {
    try {
      const trimmedSearch = search.trim();
      setMessage("");

      if (!trimmedSearch) {
        await fetchGrievances();
        return;
      }

      const response = await API.get("/grievances/search", {
        ...authConfig,
        params: {
          title: trimmedSearch
        }
      });

      setGrievances(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Search failed");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p>Manage your grievances here.</p>
        </div>
        <button className="secondary-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="form-card wide">
        <h3>{editingId ? "Update Grievance" : "Submit Grievance"}</h3>
        <form onSubmit={handleSubmit}>
          <label>Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter grievance title"
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter grievance description"
          />

          <label>Category</label>
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="Academic">Academic</option>
            <option value="Hostel">Hostel</option>
            <option value="Transport">Transport</option>
            <option value="Other">Other</option>
          </select>

          <label>Status</label>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="Pending">Pending</option>
            <option value="Resolved">Resolved</option>
          </select>

          <div className="button-row">
            <button type="submit">{editingId ? "Update" : "Submit"}</button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="search-bar">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
          placeholder="Search grievance by title"
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {message && <p className="message">{message}</p>}

      <div className="grievance-list">
        {grievances.length === 0 ? (
          <p className="empty-text">No grievances found.</p>
        ) : (
          grievances.map((grievance) => (
            <div className="grievance-card" key={grievance._id}>
              <h3>{grievance.title}</h3>
              <p>{grievance.description}</p>
              <p>
                <strong>Category:</strong> {grievance.category}
              </p>
              <p>
                <strong>Status:</strong> {grievance.status}
              </p>
              <p>
                <strong>Date:</strong> {new Date(grievance.date).toLocaleDateString()}
              </p>
              <div className="button-row">
                <button onClick={() => handleEdit(grievance)}>Edit</button>
                <button className="secondary-button" onClick={() => handleDelete(grievance._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;
