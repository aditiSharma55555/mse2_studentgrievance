import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api.js";

function Login({ saveToken }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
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
      email: submittedData.get("email")?.toString().trim() || "",
      password: submittedData.get("password")?.toString() || ""
    };

    try {
      const response = await API.post("/login", payload);
      saveToken(response.data.token);
      localStorage.setItem("student", JSON.stringify(response.data.student));
      navigate("/dashboard");
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="form-card">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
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
          autoComplete="current-password"
          placeholder="Enter your password"
        />

        <button type="submit">Login</button>
      </form>

      {message && <p className="message error">{message}</p>}
      <p>
        New user? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}

export default Login;
