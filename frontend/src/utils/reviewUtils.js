/**
 * Review Utilities - Helper functions for review and product matching
 */

/**
 * Check if a review matches a product
 * @param {Object} review - Review object from API
 * @param {Object} product - Product object from API
 * @returns {boolean} - True if review matches product
 */
export const doesReviewMatchProduct = (review, product) => {
  if (!review || !product) return false;
  
  // Get review fields (handle both camelCase and PascalCase)
  const reviewProductName = review.ProductName || review.productName;
  const reviewProductModel = review.ProductModel || review.productModel;
  const reviewProductId = review.ProductId || review.productId;
  
  // Match by product name
  if (reviewProductName && product.name) {
    if (reviewProductName.toLowerCase() === product.name.toLowerCase()) {
      return true;
    }
  }
  
  // Match by product model
  if (reviewProductModel && product.model) {
    if (reviewProductModel.toLowerCase() === product.model.toLowerCase()) {
      return true;
    }
  }
  
  // Match by product ID
  if (reviewProductId && product.id) {
    if (reviewProductId === product.id) {
      return true;
    }
  }
  
  return false;
};

/**
 * Get reviews for a specific product
 * @param {Array} reviews - Array of all reviews
 * @param {Object} product - Product object
 * @returns {Array} - Filtered reviews for the product
 */
export const getProductReviews = (reviews, product) => {
  if (!reviews || !product) return [];
  
  return reviews.filter(review => doesReviewMatchProduct(review, product));
};

/**
 * Calculate average rating for a product
 * @param {Array} reviews - Array of all reviews
 * @param {Object} product - Product object
 * @returns {number} - Average rating (0 if no reviews)
 */
export const calculateAverageRating = (reviews, product) => {
  const productReviews = getProductReviews(reviews, product);
  
  if (productReviews.length === 0) return 0;
  
  const sum = productReviews.reduce((acc, review) => {
    const rating = review.Rating || review.rating || 5;
    return acc + rating;
  }, 0);
  
  return parseFloat((sum / productReviews.length).toFixed(1));
};

/**
 * Get review count for a product
 * @param {Array} reviews - Array of all reviews
 * @param {Object} product - Product object
 * @returns {number} - Number of reviews for the product
 */
export const getProductReviewCount = (reviews, product) => {
  return getProductReviews(reviews, product).length;
};

/**
 * Debug review matching (development only)
 * @param {Array} reviews - Array of all reviews
 * @param {Object} product - Product object
 */
export const debugReviewMatching = (reviews, product) => {
  if (process.env.NODE_ENV !== 'development') return;
  
  console.group(`🔍 Debug: Review matching for ${product.name} (${product.model})`);
  
  reviews.forEach((review, index) => {
    const matches = doesReviewMatchProduct(review, product);
    const reviewProductName = review.ProductName || review.productName;
    const reviewProductModel = review.ProductModel || review.productModel;
    
    if (matches) {
      console.log(`✅ Review ${index}: MATCH`, {
        reviewProductName,
        reviewProductModel,
        productName: product.name,
        productModel: product.model,
        rating: review.Rating || review.rating
      });
    }
  });
  
  const matchingReviews = getProductReviews(reviews, product);
  console.log(`📊 Total matching reviews: ${matchingReviews.length}`);
  console.log(`⭐ Average rating: ${calculateAverageRating(reviews, product)}`);
  
  console.groupEnd();
};