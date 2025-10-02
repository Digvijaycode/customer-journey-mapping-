import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import { calculateAverageRating, getProductReviewCount, debugReviewMatching } from "../utils/reviewUtils";
import "../App.css";
import "./ProductsNew.css";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [reviews, setReviews] = useState([]);

  // Fetch products from API
  useEffect(() => {
    API.get("/Products")
      .then((res) => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setProducts([]);
        setLoading(false);
      });

    // Fetch reviews for rating display
    API.get("/Reviews")
      .then((res) => {
        console.log("Reviews fetched:", res.data); // Debug log
        console.log("Sample review structure:", res.data[0]); // Debug log
        setReviews(res.data);
      })
      .catch((err) => {
        console.error("Error fetching reviews:", err);
        setReviews([]);
      });
  }, []);

  // Group products by brand
  const groupedByBrand = products.reduce((acc, product) => {
    if (!acc[product.brand]) {
      acc[product.brand] = [];
    }
    acc[product.brand].push(product);
    return acc;
  }, {});

  // Get unique brands
  const brands = ["All", ...Object.keys(groupedByBrand)];

  // Filter products based on selected brand
  const filteredProducts = selectedBrand === "All" 
    ? products 
    : products.filter(product => product.brand === selectedBrand);



  // Generate star rating display
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} style={{ color: "#ffa500" }}>★</span>);
    }
    if (hasHalfStar) {
      stars.push(<span key="half" style={{ color: "#ffa500" }}>☆</span>);
    }
    for (let i = stars.length; i < 5; i++) {
      stars.push(<span key={i} style={{ color: "#ddd" }}>☆</span>);
    }
    return stars;
  };

  if (loading) return (
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      height: "50vh",
      fontSize: "18px" 
    }}>
      Loading products...
    </div>
  );

  if (!products.length) return (
    <div style={{ 
      textAlign: "center", 
      padding: "50px", 
      fontSize: "18px" 
    }}>
      No products available.
    </div>
  );

  return (
    <div className="products-container">
      {/* Header */}
      <div className="products-header">
        <h1>Our Premium Products</h1>
        <p>Discover the latest in technology</p>
      </div>

      {/* Brand Filter Tabs */}
      <div className="brand-filter-tabs">
        {brands.map((brand) => {
          const count = brand === "All" ? products.length : groupedByBrand[brand]?.length || 0;
          return (
            <button
              key={brand}
              className={`brand-tab ${selectedBrand === brand ? 'active' : ''}`}
              onClick={() => setSelectedBrand(brand)}
            >
              {brand} ({count})
            </button>
          );
        })}
      </div>

      {/* Brand Sections - Each brand displayed vertically with horizontal product scrolling */}
      <div className="brands-container">
        {selectedBrand === "All" ? (
          // Show all brands when "All" is selected
          Object.keys(groupedByBrand).map((brand) => (
            <div key={brand} className="brand-section">
              <div className="brand-header">
                <h2 className="brand-title">{brand}</h2>
                <span className="product-count">({groupedByBrand[brand].length} products)</span>
              </div>
              
              <div className="horizontal-scroll-container">
                <div className="products-horizontal-scroll">
                  {groupedByBrand[brand].map((product) => {
                    const avgRating = calculateAverageRating(reviews, product);
                    const reviewCount = getProductReviewCount(reviews, product);
                    
                    // Debug the first few products
                    if (groupedByBrand[brand].indexOf(product) < 2) {
                      debugReviewMatching(reviews, product);
                    }

                    return (
                      <div key={product.id} className="product-card-horizontal">
                        <div className="product-image-container">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="product-image" />
                          ) : (
                            <div className="placeholder-image">
                              <span>{product.brand}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="product-info">
                          <Link to={`/product/${product.model}`} className="product-title-link">
                            <h3 className="product-title">{product.name}</h3>
                          </Link>
                          <p className="product-model">Model: {product.model}</p>
                          
                          <div className="rating-container">
                            <div className="stars">
                              {renderStars(avgRating)}
                            </div>
                            <span className="rating-text">
                              {avgRating > 0 ? `${avgRating} (${reviewCount})` : 'No reviews'}
                            </span>
                          </div>

                          <div className="camera-container">
                            <span className="camera-label">Camera:</span>
                            <span className="camera-spec">{product.cameraMegapixels}MP</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))
        ) : (
          // Show only selected brand when specific brand is selected
          groupedByBrand[selectedBrand] && (
            <div className="brand-section">
              <div className="brand-header">
                <h2 className="brand-title">{selectedBrand}</h2>
                <span className="product-count">({groupedByBrand[selectedBrand].length} products)</span>
              </div>
              
              <div className="horizontal-scroll-container">
                <div className="products-horizontal-scroll">
                  {groupedByBrand[selectedBrand].map((product) => {
                    const avgRating = calculateAverageRating(reviews, product);
                    const reviewCount = getProductReviewCount(reviews, product);

                    return (
                      <div key={product.id} className="product-card-horizontal">
                        <div className="product-image-container">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="product-image" />
                          ) : (
                            <div className="placeholder-image">
                              <span>{product.brand}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="product-info">
                          <Link to={`/product/${product.model}`} className="product-title-link">
                            <h3 className="product-title">{product.name}</h3>
                          </Link>
                          <p className="product-model">Model: {product.model}</p>
                          
                          <div className="rating-container">
                            <div className="stars">
                              {renderStars(avgRating)}
                            </div>
                            <span className="rating-text">
                              {avgRating > 0 ? `${avgRating} (${reviewCount})` : 'No reviews'}
                            </span>
                          </div>

                          <div className="camera-container">
                            <span className="camera-label">Camera:</span>
                            <span className="camera-spec">{product.cameraMegapixels}MP</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {Object.keys(groupedByBrand).length === 0 && (
        <div className="no-products">
          <h3>No products available</h3>
          <p>Check back later for new products.</p>
        </div>
      )}
    </div>
  );
};

export default Products;