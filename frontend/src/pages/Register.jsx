
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";
import "./Auth.css";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      alert("Please fill all fields");
      return;
    }
    try {
      await API.post("/Auth/register", {
        Name: formData.name,
        Email: formData.email,
        PasswordHash: formData.password,
      });
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      alert("Registration failed");
    }
  };
  return (
    <div className="auth-container">
      <div className="auth-content">
        <div className="auth-card">
          <form onSubmit={handleRegister} className="auth-form" id="registerForm" name="registerForm">
            <h2>Create Account</h2>
        <div className="form-group">
          <label htmlFor="fullName" className="form-label">Full Name</label>
          <input
            type="text"
            id="fullName"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
            required
            autoComplete="name"
            placeholder="Enter your full name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="registerEmail" className="form-label">Email Address</label>
          <input
            type="email"
            id="registerEmail"
            name="email"
            className="form-input"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="email"
            placeholder="Enter your email"
          />
        </div>
        <div className="form-group">
          <label htmlFor="registerPassword" className="form-label">Password</label>
          <input
            type="password"
            id="registerPassword"
            name="password"
            className="form-input"
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="new-password"
            placeholder="Create a password"
          />
        </div>
        <button type="submit" className="auth-submit-btn" id="registerButton" name="registerButton">Register</button>
        <div className="auth-links">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </form>
        </div>
      </div>
    </div>
  );
}
