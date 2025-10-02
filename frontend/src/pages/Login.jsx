
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/Auth/login", { Email: email, Password: password });
      const data = res.data;

      if (data.token) {
        // Store login info
        localStorage.setItem("token", data.token);
        localStorage.setItem("loggedInUser", JSON.stringify({
          name: data.name,
          email: data.email,
          role: data.role
        }));
        localStorage.setItem("loggedIn", "true");
        if (data.role.toLowerCase() === "admin") {
          localStorage.setItem("adminLoggedIn", "true");
          navigate("/admin");
        } else {
          navigate("/products");
        }
      }
    } catch (err) {
      console.error('Login error:', err);
      console.error('Error details:', err.response?.data);
      
      const errorMessage = err.response?.data?.message || err.message || "Login failed";
      alert(`\u274c ${errorMessage}`);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-content">
        <div className="auth-card">
          <form onSubmit={handleLogin} className="auth-form" id="loginForm" name="loginForm">
            <h2>Welcome Back</h2>
        <div className="form-group">
          <label htmlFor="email" className="form-label">Email Address</label>
          <input 
            type="email" 
            id="email"
            name="email"
            className="form-input"
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            autoComplete="email"
            placeholder="Enter your email"
          />
        </div>
        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
          <input 
            type="password" 
            id="password"
            name="password"
            className="form-input"
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            autoComplete="current-password"
            placeholder="Enter your password"
          />
        </div>
        <button type="submit" className="auth-submit-btn" id="loginButton" name="loginButton">Login</button>
        <div className="auth-links">
          <p>Don't have an account? <Link to="/register">Register here</Link></p>
        </div>
      </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
