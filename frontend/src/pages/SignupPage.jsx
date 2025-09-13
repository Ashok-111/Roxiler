import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    homeAddress: "",
    password: "",
  });
  const [feedback, setFeedback] = useState({ error: "", success: "" });

  const { api } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback({ error: "", success: "" });

    try {
      await api.post("api/auth/register", {
        name: formData.fullName,
        email: formData.email,
        address: formData.homeAddress,
        password: formData.password,
      });

      setFeedback({
        success: "Account created successfully! Redirecting...",
        error: "",
      });

      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Signup failed. Please try again.";
      setFeedback({ error: msg, success: "" });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Create Account</h2>

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              name="homeAddress"
              value={formData.homeAddress}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {feedback.error && <p className="error-message">{feedback.error}</p>}
          {feedback.success && (
            <p className="success-message">{feedback.success}</p>
          )}

          <button type="submit" className="btn-primary">
            Register
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
