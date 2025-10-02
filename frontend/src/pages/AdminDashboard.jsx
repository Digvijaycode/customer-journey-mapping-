import { useEffect, useState } from "react";
import API from "../api";
import "./AdminDashboard.css";
import AdminProducts from "./AdminProducts";
import DashboardOverview from "./Overview";
import SurveyDashboard from "./SurveyDashboard";
import ProductAnalysis from "./ProductAnalysis";

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedReviewIndex, setSelectedReviewIndex] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Toggle sidebar collapse
  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  useEffect(() => {
    // Fetch products
    API.get("/Products")
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]));
    
    // Fetch reviews from database
    API.get("/Reviews")
      .then((res) => {
        setReviews(res.data);
      })
      .catch((err) => {
        console.error("Error fetching reviews:", err);
        setReviews([]);
      });
  }, []);

  const renderContent = () => {
    if (selectedReviewIndex !== null) {
      const review = reviews[selectedReviewIndex];
      
      const renderSection = (sectionName, sectionData) => {
        if (!sectionData) return null;
        try {
          const parsedData = typeof sectionData === 'string' ? JSON.parse(sectionData) : sectionData;
          if (!parsedData || Object.keys(parsedData).length === 0) return null;
          
          return (
            <div key={sectionName} style={{ marginBottom: "15px" }}>
              <strong style={{ color: "#2c3e50", fontSize: "16px" }}>
                {sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}:
              </strong>
              <div style={{ marginLeft: "15px", marginTop: "8px" }}>
                {Object.entries(parsedData).map(([question, answer], qIndex) => (
                  <div key={qIndex} style={{ marginBottom: "8px", padding: "8px", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
                    <div style={{ color: "#34495e", fontSize: "14px", fontWeight: "600" }}>
                      Q: {question}
                    </div>
                    <div style={{ color: "#27ae60", fontSize: "14px", marginTop: "4px" }}>
                      A: {answer}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        } catch (e) {
          return null;
        }
      };

      return (
        <div className="dashboard-card reviews-card">
          <button onClick={() => setSelectedReviewIndex(null)} className="back-btn">
            ← Back to All Reviews
          </button>
          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ color: "#3498db", marginBottom: "10px" }}>Review Details</h3>
            <div style={{ backgroundColor: "#ecf0f1", padding: "15px", borderRadius: "8px", marginBottom: "20px" }}>
              <p><strong>Product:</strong> {review.productName} ({review.productBrand})</p>
              <p><strong>Customer:</strong> {review.userName} ({review.userEmail})</p>
              <p><strong>Rating:</strong> {'★'.repeat(parseInt(review.rating) || 5)} ({parseInt(review.rating) || 5}/5)</p>
              <p><strong>Submitted:</strong> {new Date(review.createdAt).toLocaleString()}</p>
              <p><strong>Review:</strong> <span style={{ fontStyle: 'italic' }}>{review.content}</span></p>
              <div style={{ marginTop: "20px", textAlign: "right" }}>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
                      API.delete(`/Reviews/${review.id}`)
                        .then(() => {
                          // Remove the review from state and go back to the list
                          setReviews(reviews.filter(r => r.id !== review.id));
                          setSelectedReviewIndex(null);
                        })
                        .catch((error) => {
                          console.error('Error deleting review:', error);
                          alert('Failed to delete the review. Please try again.');
                        });
                    }
                  }}
                  style={{
                    backgroundColor: "#e74c3c",
                    color: "white",
                    border: "none",
                    padding: "8px 16px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    transition: "background-color 0.2s"
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = "#c0392b"}
                  onMouseOut={(e) => e.target.style.backgroundColor = "#e74c3c"}
                >
                  <i className="fas fa-trash"></i> Delete Review
                </button>
              </div>
            </div>
          </div>
          
          {/* Customer Journey Responses */}
          <h4 style={{ color: "2c3e50", borderBottom: "2px solid #3498db", paddingBottom: "8px", marginBottom: "20px" }}>
            Customer Journey Analysis
          </h4>

          {/* Journey analysis sections */}
          {renderSection("Persona", review.persona)}
          {renderSection("Awareness", review.awareness)}
          {renderSection("Consideration", review.consideration)}
          {renderSection("Purchase", review.purchaseDecision)}
          {renderSection("Post Purchase", review.postPurchase)}
          {renderSection("Support", review.loyalty || review.support)}
          {renderSection("Touchpoints", review.touchpoints)}
          {renderSection("Emotions", review.emotions)}
        </div>
      );
    }

    switch (activeSection) {
      case "dashboard":
        return <DashboardOverview />;

      case "products":
        return (
          <div className="dashboard-card">
            <AdminProducts />
          </div>
        );
      case "all-reviews":
        const allReviews = reviews.length > 0 ? (
          <div className="review-grid">
            {reviews.map((review, index) => (
              <div
                key={review.id || index}
                className="review-summary-card"
                onClick={() => setSelectedReviewIndex(index)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%' }}
              >
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: "#3498db" }}>{review.productName}</h4>
                  <p><strong>Customer:</strong> {review.userName}</p>
                  <p><strong>Brand:</strong> {review.productBrand}</p>
                  <p><strong>Rating:</strong> {'★'.repeat(parseInt(review.rating) || 5)}</p>
                  <p><strong>Review:</strong> {review.content?.substring(0, 100)}{review.content?.length > 100 ? '...' : ''}</p>
                  <p><strong>Reviewed on:</strong> {new Date(review.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ borderTop: '1px solid rgba(0,0,0,0.1)', marginTop: '15px', paddingTop: '15px', textAlign: 'right' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
                        API.delete(`/Reviews/${review.id}`)
                          .then(() => {
                            setReviews(reviews.filter(r => r.id !== review.id));
                          })
                          .catch((error) => {
                            console.error('Error deleting review:', error);
                            alert('Failed to delete the review. Please try again.');
                          });
                      }
                    }}
                    style={{
                      backgroundColor: "#e74c3c",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "0.9em",
                      transition: "background-color 0.2s"
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = "#c0392b"}
                    onMouseOut={(e) => e.target.style.backgroundColor = "#e74c3c"}
                  >
                    <i className="fas fa-trash"></i> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No customer reviews available yet.</p>
        );

        return (
          <div className="dashboard-card reviews-card">
            <h2>All Customer Reviews</h2>
            <p>Analyze feedback and journey mapping from all customers.</p>
            <div style={{ maxHeight: "500px", overflowY: "auto", marginTop: "20px" }}>
              {allReviews}
            </div>
          </div>
        );

      case "orders":
        return (
          <div className="dashboard-card">
            <h2>Orders Management</h2>
            <p>Order management interface coming soon...</p>
          </div>
        );



      case "survey-analytics":
        return (
          <div className="dashboard-card">
            <SurveyDashboard />
          </div>
        );
      
      case "product-analysis":
        return (
          <div className="dashboard-card">
            <ProductAnalysis />
          </div>
        );

      default:
          return <DashboardOverview />; // Replace null with DashboardOverview
      }
     
  };

  return (
    <div className={`admin-dashboard-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Left Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-header-top">
            <div className="admin-logo">
              <div className="logo-icon">⚡</div>
              <h2 className="admin-logo-text">Admin Panel</h2>
            </div>
            <button 
              className="sidebar-toggle-btn"
              onClick={toggleSidebar}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <span className="toggle-icon">
                {sidebarCollapsed ? '☰' : '✕'}
              </span>
            </button>
          </div>
          <div className="admin-profile">
            <div className="profile-avatar">👤</div>
            <div className="profile-info">
              <span className="profile-name">Administrator</span>
              <span className="profile-role">Super Admin</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-title">Main</span>
            <ul className="nav-list">
              <li className={`nav-item ${activeSection === "dashboard" ? "active" : ""}`}
                  onClick={() => { setActiveSection("dashboard"); setSelectedReviewIndex(null); }}
                  title="Dashboard Overview">
                <div className="nav-link">
                  <div className="nav-icon">📊</div>
                  <span className="nav-text">Dashboard Overview</span>
                </div>
              </li>
              <li className={`nav-item ${activeSection === "products" ? "active" : ""}`}
                  onClick={() => { setActiveSection("products"); setSelectedReviewIndex(null); }}
                  title="Manage Products">
                <div className="nav-link">
                  <div className="nav-icon">📦</div>
                  <span className="nav-text">Manage Products</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="nav-section">
            <span className="nav-section-title">Analytics</span>
            <ul className="nav-list">
              <li className={`nav-item ${activeSection === "all-reviews" ? "active" : ""}`}
                  onClick={() => { setActiveSection("all-reviews"); setSelectedReviewIndex(null); }}
                  title="All Reviews">
                <div className="nav-link">
                  <div className="nav-icon">⭐</div>
                  <span className="nav-text">All Reviews</span>
                </div>
              </li>
              <li className={`nav-item ${activeSection === "survey-analytics" ? "active" : ""}`}
                  onClick={() => { setActiveSection("survey-analytics"); setSelectedReviewIndex(null); }}
                  title="Survey Analytics">
                <div className="nav-link">
                  <div className="nav-icon">📈</div>
                  <span className="nav-text">Survey Analytics</span>
                </div>
              </li>
              <li className={`nav-item ${activeSection === "product-analysis" ? "active" : ""}`}
                  onClick={() => { setActiveSection("product-analysis"); setSelectedReviewIndex(null); }}
                  title="Product Analysis">
                <div className="nav-link">
                  <div className="nav-icon">🔍</div>
                  <span className="nav-text">Product Analysis</span>
                </div>
              </li>
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="footer-item" title="Settings">
            <div className="footer-icon">⚙️</div>
            <span className="footer-text">Settings</span>
          </div>
          <div className="footer-item" title="Logout">
            <div className="footer-icon">🚪</div>
            <span className="footer-text">Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main-content">
        <header className="content-header">
          <div className="header-left">
            <h1 className="page-title">
              {activeSection === "dashboard" && "Dashboard Overview"}
              {activeSection === "products" && "Manage Products"}
              {activeSection === "all-reviews" && "All Reviews"}
              {activeSection === "survey-analytics" && "Survey Analytics"}
              {activeSection === "product-analysis" && "Product Analysis"}
              {selectedReviewIndex !== null && "Review Details"}
            </h1>
            <p className="page-subtitle">
              {activeSection === "dashboard" && "Monitor your e-commerce performance"}
              {activeSection === "products" && "Add, edit, and manage your product catalog"}
              {activeSection === "all-reviews" && "View and analyze customer feedback"}
              {activeSection === "survey-analytics" && "Customer journey insights and analytics"}
              {activeSection === "product-analysis" && "Deep dive into product performance"}
              {selectedReviewIndex !== null && "Detailed customer review analysis"}
            </p>
          </div>
          <div className="header-right">
            <div className="header-actions">
              <button className="action-btn">
                <i className="fas fa-bell"></i>
              </button>
              <button className="action-btn">
                <i className="fas fa-search"></i>
              </button>
            </div>
          </div>
        </header>

        <div className="content-body">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;