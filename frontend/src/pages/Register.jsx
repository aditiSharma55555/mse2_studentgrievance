import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api.js";

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    // Read values from the form itself so browser autofill also works reliably
    const submittedData = new FormData(event.currentTarget);
    const payload = {
      name: submittedData.get("name")?.toString().trim() || "",
      email: submittedData.get("email")?.toString().trim() || "",
      password: submittedData.get("password")?.toString() || ""
    };

    try {
      const response = await API.post("/register", payload);
      setMessage(response.data.message);
      setTimeout(() => navigate("/login"), 800);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="form-card">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          autoComplete="name"
          placeholder="Enter your name"
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="Enter your email"
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          placeholder="Enter your password"
        />

        <button type="submit">Register</button>
      </form>

      {message && <p className="message">{message}</p>}
      <p>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default Register;
