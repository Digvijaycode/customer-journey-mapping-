// STEP 1: Required Namespace Imports for Product Management
using EshopBackend.Data;                  // Custom DbContext for database operations
using EshopBackend.Models;                // Product model and other entity classes
using Microsoft.AspNetCore.Authorization; // Authorization attributes for role-based access
using Microsoft.AspNetCore.Mvc;           // Core MVC framework for API controllers
using Microsoft.EntityFrameworkCore;      // Entity Framework Core for advanced database operations

namespace EshopBackend.Controllers
{

    /// PRODUCTS CONTROLLER - Complete CRUD Operations for Products
    /// Purpose: Manages product catalog with full Create, Read, Update, Delete functionality
    /// Route Base: /api/products
    /// Authentication: Public read access, admin-only write operations
    /// Business Rules: All products default to "Mobile" category,
    [ApiController]                  // Enables automatic model validation and API behavior
    [Route("api/[controller]")]     // Maps to /api/products
    public class ProductsController : ControllerBase
    {
        // STEP 2: Dependency Injection Field
        // Database context for product-related database operations
        private readonly EshopDbContext _db;
        
      
        /// STEP 3: Constructor with Dependency Injection
        /// Purpose: Receives EshopDbContext from ASP.NET Core DI container
        /// <param name="db">Database context injected automatically</param>
        public ProductsController(EshopDbContext db) { _db = db; }


        /// STEP 4: Get All Products Endpoint
        /// Route: GET /api/products
        /// Purpose: Retrieves complete list of all products in catalog
        /// Access: Public (no authentication required)
        /// Performance: Uses AsNoTracking() for read-only operations to improve performance
        /// <returns>List of all Product entities</returns>
        [HttpGet]                           // Maps to GET /api/products
        public async Task<IEnumerable<Product>> GetAll() =>
            await _db.Products.AsNoTracking().ToListAsync(); // No change tracking = faster reads

       
        /// STEP 5: Get Single Product by ID Endpoint
        /// Purpose: Retrieves specific product details by unique identifier
        /// Access: Public (no authentication required)
        /// <param name="id">Product ID (must be integer)</param>
        [HttpGet("{id:int}")]      // Maps to GET /api/products/123 (id constraint ensures integer)
        public async Task<ActionResult<Product>> Get(int id)
        {
            // STEP 5.1: Find product by primary key
            var p = await _db.Products.FindAsync(id);
            
            // STEP 5.2: Return 404 if product doesn't exist
            if (p == null) return NotFound();
            
            // STEP 5.3: Return found product
            return p;
        }

        /// STEP 6: Create New Product Endpoint (Admin Only)
        /// Route: POST /api/products
        /// Purpose: Adds new product to catalog with validation and business rules
        /// Access: Admin role required (JWT token with admin role claim)
        /// Business Rules: Auto-sets category to "Mobile", validates required fields
        /// <param name="product">Product data from request body</param>
        /// <returns>Created product with location header, or validation errors</returns>
        [Authorize(Roles = "admin")]       // Requires JWT token with "admin" role claim
        [HttpPost]                         // Maps to POST /api/products
        public async Task<ActionResult<Product>> Create(Product product)
        {
            try
            {
                // STEP 6.1: Log the creation attempt for debugging
                Console.WriteLine($"Creating product: {product.Name} - {product.Brand} - {product.Model}");
                
                // STEP 6.2: Check ASP.NET Core Model Validation
                // This validates data annotations on the Product model
                if (!ModelState.IsValid)
                {
                    Console.WriteLine("Model state is invalid:");
                    foreach (var error in ModelState)
                    {
                        Console.WriteLine($"Key: {error.Key}, Errors: {string.Join(", ", error.Value.Errors.Select(e => e.ErrorMessage))}");
                    }
                    return BadRequest(ModelState);
                }

                // STEP 6.3: Custom Business Validation Rules
                // Explicit validation of required fields beyond model annotations
                if (string.IsNullOrWhiteSpace(product.Name))
                    return BadRequest(new { message = "Product name is required" });
                
                if (string.IsNullOrWhiteSpace(product.Brand))
                    return BadRequest(new { message = "Product brand is required" });
                
                if (string.IsNullOrWhiteSpace(product.Model))
                    return BadRequest(new { message = "Product model is required" });

                // STEP 6.4: Camera Megapixels Validation
                if (product.CameraMegapixels < 0)
                    return BadRequest(new { message = "Camera megapixels cannot be negative" });

                // STEP 6.5: Apply Business Rules
                // Force all products to be "Mobile" category since this is mobile e-shop
                product.Category = "Mobile";

                // STEP 6.6: Add to Database
                _db.Products.Add(product);            // Mark for insertion
                await _db.SaveChangesAsync();         // Execute INSERT command
                
                // STEP 6.7: Log success and return created resource
                Console.WriteLine($"Product created successfully with ID: {product.Id}");
                // Return 201 Created with Location header pointing to new resource
                return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
            }
            catch (Exception ex)
            {
                // STEP 6.8: Error Handling
                Console.WriteLine($"Error creating product: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

       
        /// STEP 7: Update Existing Product Endpoint (Admin Only)
        /// Route: PUT /api/products/{id}
        /// Purpose: Modifies existing product with complete replacement of data
        /// Access: Admin role required
        /// Validation: ID matching, model validation, business rules, concurrency handling
        /// <param name="id">Product ID from URL</param>
        /// <param name="product">Updated product data from request body</param>
        /// <returns>204 No Content on success, or error responses</returns>
        [Authorize(Roles = "admin")]       // Admin-only access
        [HttpPut("{id}")]                  // Maps to PUT /api/products/123
        public async Task<IActionResult> Update(int id, Product product)
        {
            try
            {
                // STEP 7.1: Log the update attempt
                Console.WriteLine($"Updating product ID: {id} with data: {product.Name} - {product.Brand} - {product.Model}");
                
                // STEP 7.2: Validate ID Consistency
                // Ensure URL ID matches the product ID in request body
                if (id != product.Id)
                {
                    Console.WriteLine($"ID mismatch: URL ID {id} vs Product ID {product.Id}");
                    return BadRequest(new { message = "Product ID mismatch" });
                }

                // STEP 7.3: Model State Validation
                if (!ModelState.IsValid)
                {
                    Console.WriteLine("Model state is invalid:");
                    foreach (var error in ModelState)
                    {
                        Console.WriteLine($"Key: {error.Key}, Errors: {string.Join(", ", error.Value.Errors.Select(e => e.ErrorMessage))}");
                    }
                    return BadRequest(ModelState);
                }

                // STEP 7.4: Check if Product Exists
                var existingProduct = await _db.Products.FindAsync(id);
                if (existingProduct == null)
                {
                    Console.WriteLine($"Product with ID {id} not found");
                    return NotFound(new { message = "Product not found" });
                }

                // STEP 7.5: Business Rule Validation (same as Create)
                if (string.IsNullOrWhiteSpace(product.Name))
                    return BadRequest(new { message = "Product name is required" });
                
                if (string.IsNullOrWhiteSpace(product.Brand))
                    return BadRequest(new { message = "Product brand is required" });
                
                if (string.IsNullOrWhiteSpace(product.Model))
                    return BadRequest(new { message = "Product model is required" });

                if (product.CameraMegapixels < 0)
                    return BadRequest(new { message = "Camera megapixels cannot be negative" });

                // STEP 7.6: Apply Business Rules
                product.Category = "Mobile";

                // STEP 7.7: Update Individual Properties
                // Manual property mapping to avoid overwriting system fields
                existingProduct.Name = product.Name;
                existingProduct.Brand = product.Brand;
                existingProduct.Model = product.Model;
                existingProduct.CameraMegapixels = product.CameraMegapixels;
                existingProduct.Description = product.Description;
                existingProduct.ImageUrl = product.ImageUrl;
                existingProduct.Category = product.Category;

                // STEP 7.8: Save Changes to Database
                await _db.SaveChangesAsync();
                Console.WriteLine($"Product {id} updated successfully");
                return NoContent();                // Return 204 No Content (successful update)
            }
            catch (DbUpdateConcurrencyException ex)
            {
                // STEP 7.9: Handle Concurrency Conflicts
                // Occurs when another user modified the same record simultaneously
                Console.WriteLine($"Concurrency error updating product {id}: {ex.Message}");
                if (!await _db.Products.AnyAsync(p => p.Id == id))
                    return NotFound(new { message = "Product not found" });
                return Conflict(new { message = "Product was modified by another user" });
            }
            catch (Exception ex)
            {
                // STEP 7.10: General Error Handling
                Console.WriteLine($"Error updating product {id}: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        
        /// STEP 8: Delete Product Endpoint (Admin Only)
        /// Route: DELETE /api/products/{id}
        /// Purpose: Permanently removes product from catalog
        /// Access: Admin role required
        /// <param name="id">Product ID to delete</param>
        /// <returns>204 No Content on success, 404 if not found</returns>
        [Authorize(Roles = "admin")]       // Admin-only access
        [HttpDelete("{id}")]               // Maps to DELETE /api/products/123
        public async Task<IActionResult> Delete(int id)
        {
            // STEP 8.1: Find the product to delete
            var product = await _db.Products.FindAsync(id);
            
            // STEP 8.2: Return 404 if product doesn't exist
            if (product == null)
                return NotFound();

            // STEP 8.3: Remove from database
            // Note: This is a hard delete - consider implementing soft delete
            // for production systems to maintain data integrity and audit trails
            _db.Products.Remove(product);
            await _db.SaveChangesAsync();
            
            // STEP 8.4: Return success response
            return NoContent();               // 204 No Content indicates successful deletion
        }
    }
}
