import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import "./Navbar.css";

function Navbar() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };

    if (showProfile) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showProfile]);

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("adminLoggedIn");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <div className="navbar-logo">
            <Link to="/">
              <div className="logo-container">
                <span className="logo-icon">🛒</span>
                <div className="logo-text">
                  <h1>E-Shop</h1>
                  <span className="logo-tagline">Premium Tech</span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        <div className="navbar-right">
          <div className="navbar-links">
            {/* Only show these navigation links if user is logged in */}
            {token && (
              <>
                <Link to="/products" className="nav-link">
                  <span className="nav-icon">📱</span>
                  <span className="nav-text">Products</span>
                </Link>
                <Link to="/my-reviews" className="nav-link">
                  <span className="nav-icon">⭐</span>
                  <span className="nav-text">My Reviews</span>
                </Link>
                <Link to="/survey" className="nav-link">
                  <span className="nav-icon">📊</span>
                  <span className="nav-text">Surveys</span>
                </Link>
                {user?.role !== "admin" && (
                  <Link to="/my-journey" className="nav-link">
                    <span className="nav-icon">🚀</span>
                    <span className="nav-text">My Journey</span>
                  </Link>
                )}
                {user?.role !== "admin" && (
                  <Link to="/your-surveys" className="nav-link">
                    <span className="nav-icon">📋</span>
                    <span className="nav-text">Your Surveys</span>
                  </Link>
                )}
              </>
            )}
            
            {/* Show auth buttons in navigation area when not logged in */}
            {!token && (
              <div className="nav-auth-buttons">
                <Link to="/login" className="nav-link auth-nav-btn">
                  <span className="nav-text">Login</span>
                </Link>
                <Link to="/register" className="nav-link auth-nav-btn register">
                  <span className="nav-text">Register</span>
                </Link>
              </div>
            )}
          </div>

          <div className="navbar-auth">
            {token && (
              <div className="navbar-profile" ref={profileRef}>
                <button
                  className="profile-toggle"
                  onClick={() => setShowProfile((v) => !v)}
                  title="Profile"
                >
                  <div className="profile-avatar">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div className="profile-info">
                    <div className="profile-name">{user?.name || "User"}</div>
                    <div className="profile-role">{user?.role || "user"}</div>
                  </div>
                </button>

                {showProfile && (
                  <div className="profile-dropdown show">
                    {user?.role === "admin" && (
                      <Link to="/admin" className="dropdown-item">
                        <span className="dropdown-icon">🔧</span>
                        Admin Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="dropdown-item danger">
                      <span className="dropdown-icon">🚪</span>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
