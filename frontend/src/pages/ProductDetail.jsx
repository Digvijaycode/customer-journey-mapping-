import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api";
import { getProductReviews, calculateAverageRating } from "../utils/reviewUtils";
import "./ProductDetail.css";

const ProductDetail = () => {
  const { productModel } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await API.get("/Products");
        const foundProduct = res.data.find(p => p.model === productModel);
        if (foundProduct) setProduct(foundProduct);
      } catch (error) {
        // Handle error silently
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productModel]);

  // Fetch reviews for the product
  useEffect(() => {
    if (!product) return;
    
    const fetchReviews = async () => {
      try {
        const res = await API.get("/Reviews");
        console.log(`Fetching reviews for product: ${product.name} (${productModel})`, res.data);
        
        const productReviews = getProductReviews(res.data, product);
        
        console.log(`Found ${productReviews.length} reviews for ${product.name}`);
        setReviews(productReviews);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setReviewsLoading(false);
      }
    };

    // Initial fetch
    fetchReviews();

    // Set up polling for real-time updates every 10 seconds
    const pollInterval = setInterval(fetchReviews, 10000);

    // Cleanup interval on unmount
    return () => clearInterval(pollInterval);
  }, [product, productModel]);

  // State for helpful votes and reports
  const [helpfulVotes, setHelpfulVotes] = useState({});
  const [reportedReviews, setReportedReviews] = useState({});

          const handleHelpfulClick = async (reviewId) => {
            if (!helpfulVotes[reviewId]) {
              try {
                // Update local state immediately for better UX
                setHelpfulVotes(prev => ({
                  ...prev,
                  [reviewId]: true
                }));

                // Get the current review
                const review = reviews.find(r => r.id === reviewId);
                if (!review) return;

                // Send only the required fields to update
                const updateData = {
                  helpfulVotes: (review.helpfulVotes || 0) + 1,
                  isReported: false
                };

                await API.put(`/Reviews/${reviewId}`, updateData);
                
                // Refresh the reviews list
                const res = await API.get("/Reviews");
                const productReviews = res.data.filter(review => {
                  const matchesModel = review.productModel === productModel || review.ProductModel === productModel;
                  const matchesName = (review.productName?.toLowerCase() === product.name.toLowerCase()) ||
                                   (review.ProductName?.toLowerCase() === product.name.toLowerCase());
                  return matchesModel || matchesName;
                });
                setReviews(productReviews);
              } catch (error) {
                console.error('Error updating helpful votes:', error);
                // Revert local state if the update failed
                setHelpfulVotes(prev => {
                  const newState = { ...prev };
                  delete newState[reviewId];
                  return newState;
                });
                alert('Failed to update helpful votes. Please try again.');
              }
            }
          };  const handleReportClick = async (reviewId) => {
    if (!reportedReviews[reviewId]) {
      try {
        // Update local state immediately for better UX
        setReportedReviews(prev => ({
          ...prev,
          [reviewId]: true
        }));

        // Send report to backend
        await API.put(`/Reviews/${reviewId}`, {
          helpfulVotes: reviews.find(r => r.id === reviewId)?.helpfulVotes || 0,
          isReported: true
        });

        alert('Thank you for your report. We will review this content.');

        // Refresh reviews to get updated report count
        const res = await API.get("/Reviews");
        const productReviews = res.data.filter(review => {
          const matchesModel = review.productModel === productModel || review.ProductModel === productModel;
          const matchesName = (review.productName?.toLowerCase() === product.name.toLowerCase()) ||
                           (review.ProductName?.toLowerCase() === product.name.toLowerCase());
          return matchesModel || matchesName;
        });
        setReviews(productReviews);
      } catch (error) {
        console.error('Error reporting review:', error);
        // Revert local state if the report failed
        setReportedReviews(prev => {
          const newState = { ...prev };
          delete newState[reviewId];
          return newState;
        });
        alert('Failed to report review. Please try again.');
      }
    }
  };

  // Calculate average rating
  const getAverageRating = () => {
    return product ? calculateAverageRating(reviews, product) : 0;
  };

  // Generate star rating display
  const renderStars = (rating) => {
    return (
      <div className="stars-container">
        {[1, 2, 3, 4, 5].map((index) => {
          const starValue = rating - (index - 1);
          const starKey = `star-${index}`;
          
          if (starValue >= 1) {
            return (
              <span key={starKey} className="star full">★</span>
            );
          } else if (starValue > 0) {
            return (
              <span 
                key={starKey}
                className="star partial"
                style={{ opacity: starValue }}
              >
                ★
              </span>
            );
          } else {
            return (
              <span key={starKey} className="star empty">
                ☆
              </span>
            );
          }
        })}
      </div>
    );
  };

  // Render individual review
  const renderReview = (review, index) => {
    const reviewId = review.id || `review-${index}`;
    const hasVoted = helpfulVotes[reviewId];
    const isReported = reportedReviews[reviewId];
    const helpfulCount = review.helpfulVotes || 0;
    const userName = review.userName || review.UserName || 'Anonymous';
    const content = review.content || review.Content;
    const title = review.title || review.Title || (content?.slice(0, 50) + "...") || "Review";
    const createdAt = review.createdAt || review.CreatedAt || Date.now();

    return (
      <div className="review-card">
        <div className="review-header">
          <div className="reviewer-info">
            <div className="reviewer-avatar">
              <img 
                src={`https://ui-avatars.com/api/?name=${userName}&background=random`} 
                alt="User avatar"
              />
            </div>
            <div className="reviewer-details">
              <strong className="reviewer-name">{userName}</strong>
              {review.reviewCount && (
                <span className="reviewer-stats">
                  · {review.reviewCount} reviews
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="review-content-section">
          <div className="star-rating">
            {renderStars(review.rating || review.Rating || 5)}
          </div>
          
          <h3 className="review-title">{title}</h3>
          
          <div className="review-meta">
            Reviewed on {new Date(createdAt).toLocaleDateString()}
            {review.isVerifiedPurchase && (
              <span className="verified-badge">
                <span className="verified-icon">✓</span> 
                Verified Purchase
              </span>
            )}
          </div>
          
          <div className="review-text">
            <p>{content || "No written review provided."}</p>
          </div>

          {review.imageUrls?.length > 0 && (
            <div className="review-images">
              {review.imageUrls.map((url, imgIdx) => (
                <div key={imgIdx} className="review-image-thumbnail">
                  <img src={url} alt={`Review image ${imgIdx + 1}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Loading and error states
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="error-container">
        <h2>Product Not Found</h2>
        <p>The product you're looking for doesn't exist.</p>
        <Link to="/products" className="back-link">← Back to Products</Link>
      </div>
    );
  }

  const avgRating = getAverageRating();

  return (
    <div className="product-detail-container">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/products">Products</Link>
        <span> / </span>
        <Link to="/products">{product.brand}</Link>
        <span> / </span>
        <span>{product.name}</span>
      </nav>

      {/* Product Info Section */}
      <div className="product-detail-main">
        <div className="product-images">
          <div className="main-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="placeholder-main-image">
                <div className="brand-logo">{product.brand}</div>
                <div className="model-text">{product.model}</div>
              </div>
            )}
          </div>
          
          <div className="rating-summary">
            <div className="stars-large">
              {renderStars(avgRating)}
            </div>
            <span className="rating-text">
              {avgRating > 0 ? `${avgRating} out of 5 stars` : 'No ratings yet'}
            </span>
            <span className="review-count">
              ({reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>

        <div className="product-info">
          <div className="brand-badge">{product.brand}</div>
          <h1 className="product-title">{product.name}</h1>
          <p className="product-model">Model: {product.model}</p>

          <div className="camera-specs-section">
            <div className="camera-main">
              <span className="camera-label">Camera:</span>
              <span className="camera-megapixels">{product.cameraMegapixels}MP</span>
            </div>
          </div>

          <div className="product-description">
            <h3>About this item</h3>
            <p>{product.description || "No description available."}</p>
          </div>

          <div className="action-buttons">
            <Link to={`/review/${product.model}`}>
              <button className="write-review-btn">
                <span className="review-icon">⭐</span>
                Write a Review
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        {/* Main Reviews Grid */}
        <div className="reviews-grid">
          <div className="reviews-summary-column">
            <h2>Customer reviews</h2>
            <div className="rating-overview">
              <div className="stars-large">{renderStars(avgRating)}</div>
              <div className="rating-text">
                {avgRating} out of 5
              </div>
              <div className="ratings-count">
                {reviews.length} global {reviews.length === 1 ? 'rating' : 'ratings'}
              </div>
            </div>
            
            <div className="rating-bars">
              {[5, 4, 3, 2, 1].map(stars => {
                const count = reviews.filter(r => Math.round(r.rating || r.Rating) === stars).length;
                const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                
                return (
                  <div key={`rating-bar-${stars}`} className="rating-bar-row">
                    <div className="star-label">
                      <Link to="#" className="star-filter">{stars} star</Link>
                    </div>
                    <div className="bar-container">
                      <div className="bar-fill" style={{ width: `${percentage}%` }}></div>
                    </div>
                    <div className="percentage">{Math.round(percentage)}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="reviews-list-column">
            <div style={{
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '24px',
              paddingBottom: '16px'
            }}>
              <h3 style={{
                fontSize: '20px',
                color: 'var(--text-primary)',
                margin: 0
              }}>Top reviews from our customers</h3>
            </div>
            
            {reviewsLoading ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '40px',
                color: 'var(--text-secondary)'
              }}>
                <div style={{
                  border: '4px solid rgba(255, 255, 255, 0.1)',
                  borderTop: '4px solid var(--accent-color)',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  animation: 'spin 1s linear infinite',
                  marginBottom: '16px'
                }}></div>
                <p>Loading reviews...</p>
              </div>
            ) : reviews.filter(r => r.content || r.Content).length > 0 ? (
              <div>
                {reviews
                  .filter(r => r.content || r.Content)
                  .map((review) => (
                    <div key={`review-${review.id || review.ReviewId || review.createdAt}`} className="review-item">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <div className="reviewer-avatar">
                            {(review.userName || review.UserName || 'NU').substring(0, 2).toUpperCase()}
                          </div>
                          <div className="reviewer-details">
                            <div className="reviewer-name">
                              {review.userName || review.UserName || 'Normal User'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="review-rating">
                        {renderStars(review.rating || review.Rating)}
                      </div>
                      
                      <div className="review-content">
                        {review.content || review.Content}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <h3 style={{ color: 'var(--text-primary)', marginBottom: '16px' }}>No customer reviews yet</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Be the first to review this product and help others make an informed decision!
                </p>
                <Link to={`/review/${product.model}`}>
                  <button className="write-review-btn">
                    Write the first review
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
