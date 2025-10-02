// STEP 1: Required Namespace Imports
using Microsoft.AspNetCore.Mvc;          // Core MVC framework classes for API controllers
using Microsoft.EntityFrameworkCore;     // Entity Framework Core for database operations
using EshopBackend.Data;                 // Custom DbContext for database access

namespace EshopBackend.Controllers
{
    /// <summary>
    /// DASHBOARD CONTROLLER
    /// Purpose: Provides API endpoints for admin dashboard statistics and overview data
    /// Route Base: /api/dashboard
    /// Authentication: Currently no authentication (consider adding [Authorize] for production)
    /// </summary>
    [ApiController]                  // Enables automatic model validation and API-specific features
    [Route("api/[controller]")]     // Maps to /api/dashboard (controller name without "Controller" suffix)
    public class DashboardController : ControllerBase
    {
        // STEP 2: Dependency Injection Field
        // Store database context for performing database operations
        private readonly EshopDbContext _context;

        /// <summary>
        /// STEP 3: Constructor with Dependency Injection
        /// Purpose: Receives database context from ASP.NET Core DI container
        /// Called automatically when controller is instantiated by framework
        /// </summary>
        /// <param name="context">EshopDbContext injected by DI container</param>
        public DashboardController(EshopDbContext context)
        {
            _context = context;  // Store injected context for use in controller methods
        }

        /// <summary>
        /// STEP 4: Dashboard Overview Statistics Endpoint
        /// Route: GET /api/dashboard/overview
        /// Purpose: Retrieves key statistics for admin dashboard display
        /// Returns: Object containing counts of users, products, reviews, and brands
        /// </summary>
        [HttpGet("overview")]               // Maps to GET /api/dashboard/overview
        public async Task<IActionResult> GetOverview()
        {
            try
            {
                // STEP 4.1: Log the operation start for debugging
                Console.WriteLine("Fetching dashboard stats...");
                
                // STEP 4.2: Perform Parallel Database Queries
                // Execute multiple COUNT queries simultaneously for better performance
                // Each query counts records in different tables
                var stats = new
                {
                    // Count total registered users in Users table
                    users = await _context.Users.CountAsync(),
                    
                    // Count total product reviews in Reviews table
                    reviews = await _context.Reviews.CountAsync(),
                    
                    // Count total products in Products table
                    products = await _context.Products.CountAsync(),
                    
                    // Count unique brands by selecting distinct Brand values from Products
                    // This gives us number of different brands available in the store
                    brands = await _context.Products.Select(p => p.Brand).Distinct().CountAsync()
                };
                
                // STEP 4.3: Log the retrieved statistics for debugging
                Console.WriteLine($"Stats retrieved: Users={stats.users}, Products={stats.products}, Reviews={stats.reviews}, Brands={stats.brands}");
                
                // STEP 4.4: Return Success Response
                // HTTP 200 OK with statistics object as JSON
                return Ok(stats);
            }
            catch (Exception ex)
            {
                // STEP 4.5: Error Handling
                // Log the specific error details for debugging
                Console.WriteLine($"Error in GetOverview: {ex.Message}");
                
                // Return HTTP 500 Internal Server Error with error message
                return StatusCode(500, new { message = ex.Message });
            }
        }
    }
}