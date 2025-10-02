// Required imports for authentication functionality
using Microsoft.AspNetCore.Mvc;           // For controller attributes and HTTP responses
using Microsoft.EntityFrameworkCore;      // For async database operations
using Microsoft.IdentityModel.Tokens;     // For JWT token security
using System.Text;                        // For encoding JWT keys
using System.Security.Claims;             // For JWT claims (user identity info)
using System.IdentityModel.Tokens.Jwt;    // For creating and handling JWT tokens
using EshopBackend.Data;                  // Database context
using EshopBackend.Models;                // User and DTO models

namespace EshopBackend.Controllers
{
    /// <summary>
    /// Authentication Controller - Handles user registration and login
    /// Provides endpoints for user authentication and JWT token generation
    /// Routes: POST /api/auth/register, POST /api/auth/login
    /// </summary>
    [ApiController]                        // Enables automatic model validation and API behaviors
    [Route("api/[controller]")]           // Maps to /api/auth (controller name without "Controller")
    public class AuthController : ControllerBase
    {
        // STEP 1: Dependency Injection - Services injected by ASP.NET Core DI container
        private readonly EshopDbContext _context;        // Database context for user operations
        private readonly IConfiguration _configuration;  // Access to appsettings.json (JWT config)

        /// <summary>
        /// Constructor - DI container automatically provides required services
        /// </summary>
        /// <param name="context">Entity Framework database context</param>
        /// <param name="configuration">Application configuration (appsettings.json)</param>
        public AuthController(EshopDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        /// <summary>
        /// STEP 2: User Registration Endpoint
        /// Route: POST /api/auth/register
        /// Purpose: Creates new user accounts in the system
        /// </summary>
        /// <param name="userDto">User registration data from request body</param>
        /// <returns>Success message or error if email already exists</returns>
        [HttpPost("register")]               // Maps to POST /api/auth/register
        public async Task<IActionResult> Register([FromBody] User userDto)
        {
            // STEP 2.1: Check if email already exists in database
            // This prevents duplicate email registrations
            if (await _context.Users.AnyAsync(u => u.Email == userDto.Email))
                return BadRequest(new { message = "Email already exists" });

            // STEP 2.2: Create new user entity
            // ⚠️ SECURITY ISSUE: Password should be hashed before storing
            var user = new User
            {
                Name = userDto.Name,
                Email = userDto.Email,
                PasswordHash = userDto.PasswordHash, // ⚠️ Hash this in production with BCrypt
                Role = "user" // Default role for new registrations
            };

            // STEP 2.3: Save user to database
            _context.Users.Add(user);           // Add to EF tracking
            await _context.SaveChangesAsync();  // Persist to database

            // STEP 2.4: Return success response
            return Ok(new { message = "User registered successfully" });
        }

        /// <summary>
        /// STEP 3: User Login Endpoint
        /// Route: POST /api/auth/login
        /// Purpose: Authenticates users and returns JWT token for authorized access
        /// </summary>
        /// <param name="loginDto">Login credentials (email and password)</param>
        /// <returns>JWT token and user info on success, error message on failure</returns>
        [HttpPost("login")]                  // Maps to POST /api/auth/login
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            try
            {
                // STEP 3.1: Input Validation
                // Ensure request body and required fields are present
                if (loginDto == null)
                {
                    return BadRequest(new { message = "Login data is required" });
                }

                if (string.IsNullOrEmpty(loginDto.Email) || string.IsNullOrEmpty(loginDto.Password))
                {
                    return BadRequest(new { message = "Email and password are required" });
                }

                // STEP 3.2: Log attempt for debugging (remove in production)
                Console.WriteLine($"Attempting login for email: {loginDto.Email}");

                // STEP 3.3: Database Lookup
                // Find user by email address
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email == loginDto.Email);

                // STEP 3.4: Check if user exists
                if (user == null)
                {
                    Console.WriteLine($"No user found with email: {loginDto.Email}");
                    return Unauthorized(new { message = "Invalid credentials" });
                }

                // STEP 3.5: Log user found for debugging
                Console.WriteLine($"User found: {user.Email}, Role: {user.Role}");

                // STEP 3.6: Password Verification
                // ⚠️ SECURITY ISSUE: Plain text comparison - should use secure hash comparison
                if (user.PasswordHash != loginDto.Password)
                {
                    Console.WriteLine("Password mismatch");
                    return Unauthorized(new { message = "Invalid credentials" });
                }

                // STEP 3.7: JWT Configuration Validation
                // Get JWT signing key from configuration
                var jwtKey = _configuration["Jwt:Key"];
                if (string.IsNullOrEmpty(jwtKey))
                {
                    throw new InvalidOperationException("JWT key is not configured");
                }

                // Ensure key meets minimum security requirements for HS256
                if (jwtKey.Length < 32)
                {
                    throw new InvalidOperationException("JWT key must be at least 32 characters long");
                }

                // STEP 3.8: Create JWT Claims
                // Claims contain user identity information embedded in the token
                var claims = new[]
                {
                    new Claim(ClaimTypes.Name, user.Email),    // User identifier
                    new Claim(ClaimTypes.Role, user.Role),     // User role for authorization
                    new Claim("UserId", user.Id.ToString())    // Custom claim for user ID
                };

                // STEP 3.9: Configure JWT Security
                var keyBytes = Encoding.UTF8.GetBytes(jwtKey);              // Convert key to bytes
                var key = new SymmetricSecurityKey(keyBytes);               // Create security key
                var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256); // Signing algorithm

                // STEP 3.10: Create JWT Token
                var token = new JwtSecurityToken(
                    issuer: _configuration["Jwt:Issuer"],       // Token issuer (your app)
                    audience: _configuration["Jwt:Audience"],   // Token audience (your app)
                    claims: claims,                             // User claims
                    expires: DateTime.UtcNow.AddDays(7),      // Token expiration (7 days)
                    signingCredentials: creds                   // Signing credentials
                );

                // STEP 3.11: Generate Token String
                var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

                // STEP 3.12: Prepare Response
                // Return token and user information (exclude sensitive data)
                var response = new
                {
                    message = $"{user.Role} login successful",
                    name = user.Name,
                    email = user.Email,
                    role = user.Role,
                    token = tokenString
                };

                // STEP 3.13: Log success for debugging
                Console.WriteLine($"Login successful for {user.Email}");

                return Ok(response);
            }
            catch (Exception ex)
            {
                // STEP 3.14: Error Handling
                // Log error details and return generic error message
                Console.WriteLine($"Login error: {ex}");
                return StatusCode(500, new { message = "An error occurred during login", details = ex.Message });
            }
        }
    }
}
