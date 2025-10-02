
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api";
import "./Review.css";

export default function Review() {
    const { productModel } = useParams();
    const navigate = useNavigate();
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState("");
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!productModel) {
                setError("Invalid product model");
                setLoading(false);
                return;
            }

            console.log("Fetching product with model:", productModel); // Debug log

            try {
                setLoading(true);
                setError(null); // Clear any previous errors
                
                const res = await API.get("/Products");
                console.log("API response:", res.data); // Debug log
                
                const foundProduct = res.data.find(p => {
                    console.log("Comparing product model:", p.model, "with:", productModel); // Debug log
                    return p.model === productModel;
                });
                
                if (foundProduct) {
                    console.log("Found product:", foundProduct); // Debug log
                    setProduct(foundProduct);
                } else {
                    console.log("Product not found in response"); // Debug log
                    setError("Product not found. Please check the product URL and try again.");
                }
            } catch (error) {
                console.error("Error fetching product:", error);
                setError("Could not load product details. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productModel]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const token = localStorage.getItem("token");
        if (!token) {
            alert("Please log in to submit a review");
            navigate("/login");
            return;
        }

        const wordCount = reviewText.trim().split(/\s+/).length;
        if (!reviewText.trim()) {
            alert("Please write a review before submitting");
            return;
        }

        if (wordCount < 100) {
            alert("Your review must be at least 100 words. Current word count: " + wordCount);
            return;
        }

        if (!product) {
            alert("Cannot submit review - product not found");
            return;
        }

        try {
            // Prepare the review data according to ReviewDto model
            const reviewData = {
                productId: product.model,  // Backend accepts model as identifier
                content: reviewText.trim(),
                rating: rating,
                title: `${product.name} Review`
            };

            console.log('Submitting review with data:', reviewData); // Debug log
            
            const response = await API.post(`/Reviews`, reviewData);
            console.log('Review submission successful:', response.data);
            
            alert("\u2705 Thank you for your review!");
            navigate(`/product/${productModel}`); // Navigate back to product detail page
        } catch (err) {
            console.error('Review submission error:', err);
            console.error('Error response:', err.response?.data);
            console.error('Error details:', err);
            
            // Handle authentication errors
            if (err.response?.status === 401) {
                alert("Your session has expired. Please log in again.");
                localStorage.removeItem("token"); // Clear invalid token
                navigate("/login");
                return;
            }
            
            // Show a more specific error message
            let errorMessage = "Failed to submit review. ";
            if (err.response?.data?.message) {
                errorMessage += err.response.data.message;
            } else if (err.response?.data) {
                errorMessage += typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data);
            } else if (err.message) {
                errorMessage += err.message;
            }
            
            alert(errorMessage);
        }
    };

    if (loading) {
        return (
            <div className="review-form-container">
                <div className="loading-spinner">Loading product details...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="review-form-container">
                <div className="error-message">
                    {error}
                    <button onClick={() => navigate("/products")}>
                        Back to Products
                    </button>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="review-form-container">
                <div className="error-message">
                    Product not found
                    <button onClick={() => navigate("/products")}>
                        Back to Products
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="review-form-container">
            <h2>Review for {product?.name || 'Loading...'}</h2>
            
            {/* Product Info Section */}
            <div className="product-info">
                {product && (
                    <>
                        <div className="product-model">Model: {product.model}</div>
                        {product.brand && <div className="product-brand">Brand: {product.brand}</div>}
                    </>
                )}
            </div>
            
            {/* Rating Section */}
            <div className="rating-section">
                <h3>Rate this product</h3>
                <div className="star-rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <span
                            key={`star-rating-${star}`}
                            className={`star ${star <= rating ? 'filled' : ''}`}
                            onClick={() => setRating(star)}
                            onMouseEnter={() => {
                                // Add hover effect for better UX - target only review form stars
                                const stars = document.querySelectorAll('.review-form-container .star');
                                stars.forEach((s, index) => {
                                    if (index < star) {
                                        s.style.color = '#fbbf24';
                                    } else {
                                        s.style.color = star <= rating ? '#fbbf24' : 'rgba(255, 255, 255, 0.3)';
                                    }
                                });
                            }}
                            onMouseLeave={() => {
                                // Reset to actual rating on mouse leave - target only review form stars
                                const stars = document.querySelectorAll('.review-form-container .star');
                                stars.forEach((s, index) => {
                                    if (index < rating) {
                                        s.style.color = '#fbbf24';
                                    } else {
                                        s.style.color = 'rgba(255, 255, 255, 0.3)';
                                    }
                                });
                            }}
                            aria-label={`Rate ${star} stars`}
                            role="button"
                            tabIndex={0}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    setRating(star);
                                }
                            }}
                        >
                            ★
                        </span>
                    ))}
                </div>
                <p className="rating-text">Selected: {rating} out of 5 stars</p>
            </div>

            <form onSubmit={handleSubmit} className="review-form" id="productReviewForm" name="productReviewForm">
                <div className="review-form-section">
                    <div className="form-group">
                        <label htmlFor="reviewText">Write your review</label>
                        <textarea
                            id="reviewText"
                            name="reviewText"
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            required
                            placeholder="Share your detailed experience with this product. What did you like? What could be improved? How was the build quality, performance, and value for money? (minimum 100 words)..."
                            rows={8}
                            className="review-textarea"
                            disabled={!product}
                            autoComplete="off"
                        />
                        <div className="word-count" style={{
                            color: reviewText.trim().split(/\s+/).length < 100 ? '#ef4444' : '#10b981'
                        }}>
                            Word count: {reviewText.trim() ? reviewText.trim().split(/\s+/).length : 0} / 100 minimum
                            {reviewText.trim().split(/\s+/).length < 100 && (
                                <span style={{ marginLeft: '8px', fontSize: '0.85em' }}>
                                    ({100 - reviewText.trim().split(/\s+/).length} more words needed)
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="form-navigation">
                    <button 
                        type="submit" 
                        className="submit-btn"
                        id="submitReviewButton"
                        name="submitReviewButton"
                        disabled={!product || !reviewText.trim() || reviewText.trim().split(/\s+/).length < 100}
                    >
                        {!product || !reviewText.trim() || reviewText.trim().split(/\s+/).length < 100 ? 
                            'Complete Review to Submit' : 
                            'Submit Review'
                        }
                    </button>
                    <button 
                        type="button" 
                        className="cancel-btn" 
                        id="cancelReviewButton"
                        name="cancelReviewButton"
                        onClick={() => navigate(`/product/${productModel}`)}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}