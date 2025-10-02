// STEP 1: Required Namespace Imports for Review Management
using EshopBackend.Data;                  // Custom DbContext for database operations
using EshopBackend.Models;                // Review, ReviewDto, ReviewUpdateDto models
using Microsoft.AspNetCore.Authorization; // JWT authentication and authorization attributes
using Microsoft.AspNetCore.Mvc;           // Core MVC framework for API controllers
using Microsoft.EntityFrameworkCore;      // Advanced EF Core features like Include() for joins

namespace EshopBackend.Controllers
{
    
    /// REVIEWS CONTROLLER - Product Review and Customer Journey Management
    /// Purpose: Handles product reviews with customer journey analytics data
    /// Route Base: /api/reviews
    /// Authentication: Mixed - public read, authenticated write/delete with ownership checks
    /// Special Features: Customer journey tracking, user ownership validation, detailed analytics
    [ApiController]                  // Enables automatic model validation and API conventions
    [Route("api/[controller]")]     // Maps to /api/reviews
    public class ReviewsController : ControllerBase
    {
        // STEP 2: Dependency Injection Field
        private readonly EshopDbContext _db;
        
        /// <summary>
        /// STEP 3: Constructor with Dependency Injection
        /// </summary>
        /// <param name="db">Database context injected by ASP.NET Core DI</param>
        public ReviewsController(EshopDbContext db) { _db = db; }

        /// <summary>
        /// STEP 4: Get Current User's Reviews Endpoint
        /// Route: GET /api/reviews/my-reviews
        /// Purpose: Retrieves all reviews written by authenticated user with full customer journey data
        /// Access: Authenticated users only (JWT token required)
        /// Returns: User's reviews with product details and customer journey analytics
        /// </summary>
        [Authorize]                         // Requires valid JWT token
        [HttpGet("my-reviews")]            // Maps to GET /api/reviews/my-reviews
        public async Task<IActionResult> GetMyReviews()
        {
            try
            {
                // STEP 4.1: Validate Authentication
                if (User == null || User.Identity == null || !User.Identity.IsAuthenticated)
                {
                    return Unauthorized(new { message = "Not authenticated" });
                }

                // STEP 4.2: Extract User Email from JWT Token
                var userEmail = User.Identity.Name;  // ClaimTypes.Name from JWT
                if (string.IsNullOrEmpty(userEmail))
                {
                    return Unauthorized(new { message = "Invalid token" });
                }

                // STEP 4.3: Find User in Database
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                if (user == null)
                {
                    return Unauthorized(new { message = "User not found" });
                }

                // STEP 4.4: Query User's Reviews with Related Data
                var reviews = await _db.Reviews
                    .Where(r => r.UserId == user.Id)        // Filter by current user
                    .Include(r => r.Product)                 // JOIN with Products table
                    .OrderByDescending(r => r.CreatedAt)     // Newest first
                    .Select(r => new                         // Project to anonymous object
                    {
                        // STEP 4.5: Basic Review Data
                        r.Id,
                        r.Rating,
                        r.Content,
                        r.CreatedAt,
                        
                        // STEP 4.6: User Information
                        UserName = user.Name,
                        UserEmail = user.Email,
                        
                        // STEP 4.7: Product Information (with null safety)
                        ProductName = r.Product != null ? r.Product.Name : "Unknown Product",
                        ProductBrand = r.Product != null ? r.Product.Brand : "Unknown Brand",
                        ProductModel = r.Product != null ? r.Product.Model : "Unknown Model",
                        
                        // STEP 4.8: Customer Journey Analytics Data
                        // These fields track user's journey from awareness to loyalty
                        Awareness = r.Awareness ?? "",           // How user became aware of product
                        Consideration = r.Consideration ?? "",   // Factors considered before purchase
                        PurchaseDecision = r.PurchaseDecision ?? "", // Final decision factors
                        PostPurchase = r.PostPurchase ?? "",     // Post-purchase experience
                        Loyalty = r.Loyalty ?? "",               // Likelihood to recommend/repurchase
                        Touchpoints = r.Touchpoints ?? "",       // Customer interaction points
                        Emotions = r.Emotions ?? ""              // Emotional journey throughout process
                    })
                    .AsNoTracking()                          // Improve performance for read-only
                    .ToListAsync();

                return Ok(reviews);
            }
            catch (Exception ex)
            {
                // STEP 4.9: Comprehensive Error Handling and Logging
                Console.WriteLine($"Error fetching user reviews: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner exception: {ex.InnerException.Message}");
                    Console.WriteLine($"Inner stack trace: {ex.InnerException.StackTrace}");
                }
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 5: Get All Reviews Endpoint (Public Access)
        /// Route: GET /api/reviews
        /// Purpose: Retrieves all reviews from all users with basic information
        /// Access: Public (no authentication required)
        /// Use Case: Display reviews on product pages, public review listings
        /// </summary>
        [HttpGet]                           // Maps to GET /api/reviews
        public async Task<IActionResult> GetAllReviews()
        {
            try
            {
                // STEP 5.1: Query All Reviews with Related Data
                var reviews = await _db.Reviews
                    .Include(r => r.User)                    // JOIN with Users table
                    .Include(r => r.Product)                 // JOIN with Products table
                    .OrderByDescending(r => r.CreatedAt)     // Newest reviews first
                    .Select(r => new                         // Project to anonymous object
                    {
                        // STEP 5.2: Basic Review Information
                        r.Id,
                        r.Rating,
                        r.Content,
                        r.CreatedAt,
                        
                        // STEP 5.3: User Information (with null safety)
                        UserName = r.User != null ? r.User.Name : "Unknown User",
                        UserEmail = r.User != null ? r.User.Email : "Unknown Email",
                        
                        // STEP 5.4: Product Information (with null safety)
                        ProductName = r.Product != null ? r.Product.Name : "Unknown Product",
                        ProductBrand = r.Product != null ? r.Product.Brand : "Unknown Brand",
                        ProductModel = r.Product != null ? r.Product.Model : "Unknown Model"
                        
                        // NOTE: Customer journey data excluded for public endpoint
                        // (Awareness, Consideration, etc. are private analytics data)
                    })
                    .AsNoTracking()                          // Read-only optimization
                    .ToListAsync();

                return Ok(reviews);
            }
            catch (Exception ex)
            {
                // STEP 5.5: Comprehensive Error Handling
                Console.WriteLine($"Error fetching reviews: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner exception: {ex.InnerException.Message}");
                    Console.WriteLine($"Inner stack trace: {ex.InnerException.StackTrace}");
                }
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 6: Create New Review Endpoint (Authenticated Users)
        /// Route: POST /api/reviews
        /// Purpose: Allows authenticated users to submit product reviews with customer journey data
        /// Access: Authenticated users only (JWT token required)
        /// Features: Product lookup by name/model, customer journey tracking, comprehensive validation
        /// </summary>
        /// <param name="reviewDto">Review data including product identifier and customer journey information</param>
        [Authorize]                         // Requires valid JWT token
        [HttpPost]                          // Maps to POST /api/reviews
        public async Task<IActionResult> Create(ReviewDto reviewDto)
        {
            try
            {
                // STEP 6.1: Authentication Validation
                if (User == null || User.Identity == null || !User.Identity.IsAuthenticated)
                {
                    return Unauthorized(new { message = "Not authenticated", details = "No valid authentication token found" });
                }

                // STEP 6.2: Product Lookup and Validation
                // Find product by either name or model (flexible product identification)
                string productIdentifier = reviewDto.ProductId;
                var product = await _db.Products.FirstOrDefaultAsync(p => 
                    p.Name.ToLower() == productIdentifier.ToLower() || 
                    p.Model.ToLower() == productIdentifier.ToLower());
                    
                if (product == null)
                {
                    return BadRequest(new { message = "Invalid product", details = $"Product with name or model '{productIdentifier}' not found" });
                }

                // STEP 6.3: User Identity Extraction from JWT Token
                var userEmail = User.Identity.Name;  // ClaimTypes.Name from JWT
                if (string.IsNullOrEmpty(userEmail))
                {
                    return Unauthorized(new { message = "Invalid token", details = "Token does not contain user email" });
                }

                // STEP 6.4: User Database Lookup
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                if (user == null)
                {
                    return Unauthorized(new { message = "User not found", details = $"User with email {userEmail} not found" });
                }

                // STEP 6.5: Debug Logging for Development
                Console.WriteLine($"Creating review for Product: {product.Id}, User: {user.Id}");

                // STEP 6.6: Create Review Entity with Customer Journey Data
                var review = new Review
                {
                    // STEP 6.7: Core Review Information
                    ProductId = product.Id,
                    UserId = user.Id,
                    Rating = reviewDto.Rating > 0 ? reviewDto.Rating : 5,  // Default to 5 if invalid
                    Content = reviewDto.Content,                           // User's review text
                    Title = reviewDto.Title,
                    ImageUrls = reviewDto.ImageUrls,
                    IsVerifiedPurchase = reviewDto.IsVerifiedPurchase,
                    
                    // STEP 6.8: Customer Journey Analytics Fields
                    // These fields capture the user's experience throughout their purchase journey
                    Awareness = reviewDto.Awareness,           // How they discovered the product
                    Consideration = reviewDto.Consideration,   // Factors they considered
                    PurchaseDecision = reviewDto.PurchaseDecision, // Final decision factors
                    PostPurchase = reviewDto.PostPurchase,     // Post-purchase experience
                    Loyalty = reviewDto.Loyalty,               // Likelihood to recommend/repurchase
                    Touchpoints = reviewDto.Touchpoints,       // Customer interaction points
                    Emotions = reviewDto.Emotions              // Emotional journey data
                };

                // STEP 6.9: Save Review to Database
                _db.Reviews.Add(review);                       // Mark for insertion
                await _db.SaveChangesAsync();                  // Execute INSERT command
                
                Console.WriteLine($"Review created successfully with ID: {review.Id}");
                
                // STEP 6.10: Prepare Response Object
                // Return simplified response to avoid circular references and sensitive data
                var response = new
                {
                    // Basic review information
                    Id = review.Id,
                    ProductId = review.ProductId,
                    UserId = review.UserId,
                    Rating = review.Rating,
                    Content = review.Content,
                    Title = review.Title,
                    ImageUrls = review.ImageUrls,
                    CreatedAt = review.CreatedAt,
                    
                    // Customer journey analytics data
                    Awareness = review.Awareness,
                    Consideration = review.Consideration,
                    PurchaseDecision = review.PurchaseDecision,
                    PostPurchase = review.PostPurchase,
                    Loyalty = review.Loyalty,
                    Touchpoints = review.Touchpoints,
                    Emotions = review.Emotions,
                    
                    Message = "Review submitted successfully"
                };
                
                return Ok(response);
            }
            catch (Exception ex)
            {
                // STEP 6.11: Comprehensive Error Handling and Logging
                Console.WriteLine($"Error creating review: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner exception: {ex.InnerException.Message}");
                    Console.WriteLine($"Inner stack trace: {ex.InnerException.StackTrace}");
                }
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 7: Update Review Metadata Endpoint (Public Access)
        /// Route: PUT /api/reviews/{id}
        /// Purpose: Updates limited review metadata like helpful votes and report counts
        /// Access: Public (no authentication) - for community interaction features
        /// Scope: Only allows updating HelpfulVotes and ReportCount, not review content
        /// </summary>
        /// <param name="id">Review ID to update</param>
        /// <param name="updateDto">Update data containing helpful votes and report flag</param>
        [HttpPut("{id:int}")]              // Maps to PUT /api/reviews/123
        public async Task<IActionResult> Update(int id, ReviewUpdateDto updateDto)
        {
            try
            {
                // STEP 7.1: Find Existing Review
                var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == id);
                if (review == null)
                {
                    return NotFound(new { message = "Review not found" });
                }

                // STEP 7.2: Update Limited Fields Only
                // This endpoint is designed for community interaction, not content editing
                
                // Update helpful votes count (community engagement metric)
                review.HelpfulVotes = updateDto.HelpfulVotes;
                
                // STEP 7.3: Handle Report Flag
                // If review is being reported, increment the report counter
                if (updateDto.IsReported)
                {
                    review.ReportCount++;  // Increment existing count
                    // Note: In production, consider implementing report reason tracking
                    // and automatic moderation thresholds
                }

                // STEP 7.4: Save Changes to Database
                await _db.SaveChangesAsync();

                return Ok(new { message = "Review updated successfully" });
            }
            catch (Exception ex)
            {
                // STEP 7.5: Error Handling and Logging
                Console.WriteLine($"Error updating review: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner exception: {ex.InnerException.Message}");
                    Console.WriteLine($"Inner stack trace: {ex.InnerException.StackTrace}");
                }
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 8: Delete Review Endpoint (Authenticated Users with Ownership)
        /// Route: DELETE /api/reviews/{id}
        /// Purpose: Allows users to delete their own reviews with ownership validation
        /// Access: Authenticated users only, can only delete their own reviews
        /// Security: Implements ownership checks to prevent unauthorized deletions
        /// </summary>
        /// <param name="id">Review ID to delete</param>
        [Authorize]                         // Requires valid JWT token
        [HttpDelete("{id:int}")]           // Maps to DELETE /api/reviews/123
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                // STEP 8.1: Authentication Validation
                if (User == null || User.Identity == null || !User.Identity.IsAuthenticated)
                {
                    return Unauthorized(new { message = "Not authenticated" });
                }

                // STEP 8.2: Extract User Identity from JWT Token
                var userEmail = User.Identity.Name;
                if (string.IsNullOrEmpty(userEmail))
                {
                    return Unauthorized(new { message = "Invalid token" });
                }

                // STEP 8.3: Find User in Database
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                if (user == null)
                {
                    return Unauthorized(new { message = "User not found" });
                }

                // STEP 8.4: Find the Review to Delete with explicit tracking
                var review = await _db.Reviews.FirstOrDefaultAsync(r => r.Id == id);
                if (review == null)
                {
                    return NotFound(new { message = "Review not found" });
                }

                // STEP 8.5: Ownership Validation
                // Critical security check: ensure user can only delete their own reviews OR user is admin
                if (review.UserId != user.Id && user.Role != "admin")
                {
                    // Return 403 Forbidden if non-admin user tries to delete someone else's review
                    return StatusCode(403, new { message = "You can only delete your own reviews" });
                }

                // STEP 8.6: Perform Hard Delete with explicit transaction
                // Use a transaction to ensure data consistency
                using var transaction = await _db.Database.BeginTransactionAsync();
                try
                {
                    // Explicitly remove the review entity
                    _db.Reviews.Remove(review);
                    
                    // Save changes within the transaction
                    var result = await _db.SaveChangesAsync();
                    
                    // Commit if successful
                    await transaction.CommitAsync();
                    
                    // STEP 8.7: Success Logging and Response
                    Console.WriteLine($"Review {id} deleted successfully by user {userEmail}. Rows affected: {result}");
                    return Ok(new { message = "Review deleted successfully" });
                }
                catch (Exception)
                {
                    // Rollback transaction on any database error
                    await transaction.RollbackAsync();
                    throw; // Re-throw to be caught by outer exception handler
                }
            }
            catch (Exception ex)
            {
                // STEP 8.8: Comprehensive Error Handling
                Console.WriteLine($"Error deleting review: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Inner exception: {ex.InnerException.Message}");
                    Console.WriteLine($"Inner stack trace: {ex.InnerException.StackTrace}");
                }
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }
    }
}
