import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import "./MyReviews.css";

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [expandedReviews, setExpandedReviews] = useState(new Set());
  const [deletingReviews, setDeletingReviews] = useState(new Set());

  // Toggle review expansion
  const toggleReviewExpansion = (reviewId) => {
    setExpandedReviews(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
  };

  // Delete review function
  const deleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
      return;
    }

    // Add to deleting state
    setDeletingReviews(prev => new Set([...prev, reviewId]));

    try {
      await API.delete(`/Reviews/${reviewId}`);
      
      // Remove the review from the state
      setReviews(prevReviews => prevReviews.filter(review => review.id !== reviewId));
      
      // Also remove it from expanded reviews if it was expanded
      setExpandedReviews(prev => {
        const newSet = new Set(prev);
        newSet.delete(reviewId);
        return newSet;
      });
      
      alert("✅ Review deleted successfully!");
    } catch (err) {
      console.error("Error deleting review:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete review";
      alert(`❌ Error: ${errorMessage}`);
    } finally {
      // Remove from deleting state
      setDeletingReviews(prev => {
        const newSet = new Set(prev);
        newSet.delete(reviewId);
        return newSet;
      });
    }
  };

  useEffect(() => {
    const fetchUserReviews = async () => {
      try {
        // Get user info from token or localStorage
        const token = localStorage.getItem('token');
        let currentUserEmail = "";

        if (token) {
          try {
            // Try to get user from localStorage - check both 'user' and 'loggedInUser'
            let storedUser = localStorage.getItem('loggedInUser');
            if (!storedUser) {
              storedUser = localStorage.getItem('user');
            }
            
            if (storedUser) {
              const user = JSON.parse(storedUser);
              currentUserEmail = user.email;
              setUserEmail(user.email);
              console.log("Found user email:", user.email);
            } else {
              // If no stored user, try to decode token or make an API call to get user info
              console.log("No user data in localStorage");
            }
          } catch (e) {
            console.error("Error parsing user data:", e);
          }
        }

        // Fetch all reviews
        const reviewsResponse = await API.get("/Reviews");
        
        // Filter reviews by current user
        const allReviews = reviewsResponse.data;
        console.log("All reviews from API:", allReviews);
        console.log("Current user email:", currentUserEmail);
        
        let userReviews = [];
        if (currentUserEmail) {
          // Check both UserEmail and userEmail fields (API inconsistency)
          userReviews = allReviews.filter(review => {
            const reviewEmail = review.userEmail || review.UserEmail;
            console.log(`Checking review ${review.id}: reviewEmail='${reviewEmail}' vs currentUserEmail='${currentUserEmail}'`);
            return reviewEmail && reviewEmail.toLowerCase() === currentUserEmail.toLowerCase();
          });
          console.log("Filtered user reviews:", userReviews);
          console.log(`Found ${userReviews.length} reviews for user ${currentUserEmail}`);
        } else {
          console.log("No current user email found - user may not be logged in");
        }
        
        setReviews(userReviews);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        setLoading(false);
      }
    };

    fetchUserReviews();
  }, []);

  // Generate star rating display
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star full">★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">☆</span>);
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<span key={i} className="star empty">☆</span>);
    }
    return stars;
  };

  // Render individual review section
  const renderSection = (sectionName, sectionData) => {
    if (!sectionData) return null;
    try {
      const parsedData = typeof sectionData === 'string' ? JSON.parse(sectionData) : sectionData;
      if (!parsedData || Object.keys(parsedData).length === 0) return null;
      
      return (
        <div className="review-section">
          <h5 className="section-title">{sectionName}</h5>
          <div className="section-content">
            {Object.entries(parsedData).map(([question, answer], qIndex) => (
              <div key={qIndex} className="qa-pair">
                <div className="question">Q: {question}</div>
                <div className="answer">A: {answer}</div>
              </div>
            ))}
          </div>
        </div>
      );
    } catch (e) {
      return null;
    }
  };

  if (loading) {
    return (
      <div className="my-reviews-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-reviews-container">
      <div className="my-reviews-header">
        <h1>My Reviews</h1>
        <p>Here are all the reviews you've submitted</p>
      </div>

      {reviews.length > 0 ? (
        <div className="reviews-grid">
          {reviews.map((review, index) => {
            const reviewId = review.id || index;
            const isExpanded = expandedReviews.has(reviewId);
            const isDeleting = deletingReviews.has(reviewId);
            
            return (
              <div key={reviewId} className="my-review-card">
                {/* Clickable Header */}
                <div 
                  className="review-header-clickable" 
                  onClick={() => toggleReviewExpansion(reviewId)}
                >
                  <div className="review-product-info">
                    <div className="product-info-left">
                      <h3 className="product-name">{review.productName || review.ProductName}</h3>
                      <p className="product-brand">{review.productBrand || review.ProductBrand}</p>
                    </div>
                    <div className="review-meta">
                      <div className="review-rating">
                        {renderStars(review.rating || review.Rating || 5)}
                        <span className="rating-number">({review.rating || review.Rating || 5}/5)</span>
                      </div>
                      <span className="review-date">
                        {new Date(review.createdAt || review.CreatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="expand-icon">
                      {isExpanded ? '▼' : '▶'}
                    </div>
                  </div>
                </div>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div className="review-expanded-content">
                    {/* Quick Actions */}
                    <div className="review-quick-actions">
                      <Link to={`/product/${review.productModel || review.ProductModel}`} className="quick-link-btn">
                        View Product
                      </Link>
                      <Link to={`/review/${review.productModel || review.ProductModel}`} className="quick-link-btn secondary">
                        Edit Review
                      </Link>
                      <button 
                        className={`quick-link-btn danger ${isDeleting ? 'deleting' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteReview(review.id || review.Id);
                        }}
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <>
                            <span className="loading-spinner">⏳</span> Deleting...
                          </>
                        ) : (
                          <>
                            🗑️ Delete Review
                          </>
                        )}
                      </button>
                    </div>

              {(review.content || review.Content) && (
                <div className="review-content">
                  <h4>My Review</h4>
                  <p>{review.content || review.Content}</p>
                </div>
              )}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-reviews">
          <div className="no-reviews-icon">📝</div>
          <h2>No Reviews Found</h2>
          <p>
            {userEmail 
              ? `No reviews found for ${userEmail}. Start exploring products and share your experience!`
              : "Please log in to see your reviews."
            }
          </p>
          
          <div className="debug-info">
            <h3>Debug Information</h3>
            <p><strong>User Email:</strong> {userEmail || "Not logged in"}</p>
            <p><strong>Total Reviews in System:</strong> {reviews.length}</p>
            <p><strong>Authentication Status:</strong> {localStorage.getItem('token') ? 'Authenticated' : 'Not authenticated'}</p>
          </div>
          
          <Link to="/products" className="browse-products-btn">
            🛍️ Browse Products
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyReviews;
