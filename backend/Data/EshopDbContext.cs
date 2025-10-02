// STEP 1: Required Namespace Imports for Database Context
using Microsoft.EntityFrameworkCore;     // Core Entity Framework functionality
using EshopBackend.Models;               // All entity models for the application

namespace EshopBackend.Data
{
    /// <summary>
    /// ESHOP DATABASE CONTEXT
    /// Purpose: Central database context for the e-shop application
    /// Responsibilities:
    /// - Entity configuration and relationships
    /// - Database schema definition
    /// - Data seeding for initial application state
    /// - Database migration management
    /// 
    /// Database Structure:
    /// - User management system with role-based access
    /// - Product catalog for mobile devices
    /// - Review system with customer journey analytics
    /// - Advanced survey system with complex question types
    /// 
    /// Key Features:
    /// - Proper foreign key relationships with cascading deletes
    /// - Seed data for development and testing
    /// - Support for both authenticated and anonymous operations
    /// </summary>
    public class EshopDbContext : DbContext
    {
        /// <summary>
        /// STEP 2: Constructor with Dependency Injection
        /// Purpose: Receives database configuration from ASP.NET Core DI container
        /// Options typically contain connection string and database provider settings
        /// </summary>
        /// <param name="options">Database context options (connection string, provider, etc.)</param>
        public EshopDbContext(DbContextOptions<EshopDbContext> options)
            : base(options)
        {
        }

        // STEP 3: ENTITY SETS (Database Tables)
        // Each DbSet<T> represents a table in the database

        /// <summary>
        /// USERS TABLE: Application users with authentication and roles
        /// Contains admin and regular user accounts
        /// Used for login, authorization, and user-specific operations
        /// </summary>
        public DbSet<User> Users { get; set; }

        /// <summary>
        /// PRODUCTS TABLE: Mobile device catalog
        /// Contains all available products with pricing and specifications
        /// Central to the e-shop functionality
        /// </summary>
        public DbSet<Product> Products { get; set; }

        /// <summary>
        /// REVIEWS TABLE: Product reviews with customer journey data
        /// Links users to products with satisfaction ratings and analytics
        /// Supports both traditional reviews and advanced customer journey tracking
        /// </summary>
        public DbSet<Review> Reviews { get; set; }
        
        // STEP 4: SURVEY SYSTEM TABLES
        // Complex survey system with multiple related entities

        /// <summary>
        /// SURVEYS TABLE: Survey definitions and metadata
        /// Contains survey templates with titles, descriptions, and status
        /// </summary>
        public DbSet<Survey> Surveys { get; set; }

        /// <summary>
        /// SURVEY QUESTIONS TABLE: Individual questions within surveys
        /// Supports multiple question types (scale, multiple choice, text, ranking)
        /// Includes customer journey categorization for analytics
        /// </summary>
        public DbSet<SurveyQuestion> SurveyQuestions { get; set; }

        /// <summary>
        /// SURVEY RESPONSES TABLE: User responses to complete surveys
        /// Links users and products to survey submissions
        /// Tracks completion status and timing
        /// </summary>
        public DbSet<SurveyResponse> SurveyResponses { get; set; }

        /// <summary>
        /// QUESTION RESPONSES TABLE: Individual answers to survey questions
        /// Stores responses in multiple formats (text, numeric, JSON) based on question type
        /// Core data for all survey analytics
        /// </summary>
        public DbSet<QuestionResponse> QuestionResponses { get; set; }

        /// <summary>
        /// STEP 5: Model Configuration and Relationships
        /// Purpose: Defines entity relationships, constraints, and seed data
        /// Called automatically by Entity Framework during database creation/migration
        /// </summary>
        /// <param name="modelBuilder">EF Core model builder for configuration</param>
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // STEP 6: SEED DATA - Initial Application State
            // Provides default users and products for development and testing

            /// <summary>
            /// USER SEED DATA: Default admin and user accounts
            /// ⚠️ SECURITY WARNING: Using plain text passwords - implement proper hashing
            /// </summary>
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Name = "Admin",
                    Email = "admin@eshop.com",
                    PasswordHash = "adminpass", // ⚠️ Replace with properly hashed password
                    Role = "admin"               // Administrative access
                },
                new User
                {
                    Id = 2,
                    Name = "Normal User",
                    Email = "user@eshop.com",
                    PasswordHash = "userpass",  // ⚠️ Replace with properly hashed password
                    Role = "user"               // Regular customer access
                }
            );

            /// <summary>
            /// PRODUCT SEED DATA: Sample mobile devices for testing
            /// Provides initial catalog content for development
            /// </summary>
            modelBuilder.Entity<Product>().HasData(
                new Product
                {
                    Id = 1,
                    Name = "Galaxy Watch 6",
                    Brand = "Samsung",
                    Model = "SM-R930",
                    CameraMegapixels = 5,
                    Description = "The Samsung Galaxy Watch 6 combines style and technology to offer a comprehensive smartwatch experience. Featuring advanced health monitoring, GPS tracking, and seamless smartphone integration."
                },
                new Product
                {
                    Id = 2,
                    Name = "iPhone 16 Pro Max",
                    Brand = "Apple",
                    Model = "A3100",
                    CameraMegapixels = 48,
                    Description = "The iPhone 16 Pro features Apple's most advanced camera system to date, engineered for precision photography and professional-grade video. It is equipped with a triple-lens camera setup, including a 48MP main sensor with advanced computational photography capabilities. The device supports 4K video recording with ProRes and offers exceptional low-light performance. With the powerful A18 Pro chip, users experience lightning-fast performance for demanding applications and games. The titanium design provides durability while maintaining a premium feel. Advanced features include Action Button customization, USB-C connectivity, and up to 29 hours of video playback battery life."
                }
            );

            // STEP 7: ENTITY RELATIONSHIPS CONFIGURATION
            // Defines foreign keys, navigation properties, and delete behaviors

            /// <summary>
            /// SURVEY -> QUESTIONS RELATIONSHIP (One-to-Many)
            /// When survey is deleted, all questions are also deleted (CASCADE)
            /// </summary>
            modelBuilder.Entity<SurveyQuestion>()
                .HasOne(q => q.Survey)               // Each question belongs to one survey
                .WithMany(s => s.Questions)          // Each survey has many questions
                .HasForeignKey(q => q.SurveyId)      // Foreign key: SurveyId
                .OnDelete(DeleteBehavior.Cascade);   // Delete questions when survey is deleted

            /// <summary>
            /// SURVEY -> RESPONSES RELATIONSHIP (One-to-Many)
            /// When survey is deleted, all responses are also deleted (CASCADE)
            /// </summary>
            modelBuilder.Entity<SurveyResponse>()
                .HasOne(r => r.Survey)
                .WithMany(s => s.Responses)
                .HasForeignKey(r => r.SurveyId)
                .OnDelete(DeleteBehavior.Cascade);

            /// <summary>
            /// USER -> SURVEY RESPONSES RELATIONSHIP (One-to-Many, Optional)
            /// When user is deleted, set survey responses UserId to NULL (preserve data)
            /// Allows anonymous survey responses (UserId can be null)
            /// </summary>
            modelBuilder.Entity<SurveyResponse>()
                .HasOne(r => r.User)
                .WithMany()                          // User doesn't navigate back to survey responses
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.SetNull);   // Preserve survey data when user deleted

            /// <summary>
            /// PRODUCT -> SURVEY RESPONSES RELATIONSHIP (One-to-Many, Optional)
            /// When product is deleted, set survey responses ProductId to NULL
            /// Preserves valuable survey data even if product is discontinued
            /// </summary>
            modelBuilder.Entity<SurveyResponse>()
                .HasOne(r => r.Product)
                .WithMany()                          // Product doesn't navigate back to survey responses
                .HasForeignKey(r => r.ProductId)
                .OnDelete(DeleteBehavior.SetNull);

            /// <summary>
            /// SURVEY RESPONSE -> QUESTION RESPONSES RELATIONSHIP (One-to-Many)
            /// When survey response is deleted, all individual question answers are deleted
            /// Maintains data integrity for survey submissions
            /// </summary>
            modelBuilder.Entity<QuestionResponse>()
                .HasOne(qr => qr.SurveyResponse)
                .WithMany(sr => sr.QuestionResponses)
                .HasForeignKey(qr => qr.SurveyResponseId)
                .OnDelete(DeleteBehavior.Cascade);

            /// <summary>
            /// QUESTION -> QUESTION RESPONSES RELATIONSHIP (One-to-Many)
            /// When question is deleted, all responses to that question are deleted
            /// Ensures referential integrity in survey system
            /// </summary>
            modelBuilder.Entity<QuestionResponse>()
                .HasOne(qr => qr.Question)
                .WithMany(q => q.QuestionResponses)
                .HasForeignKey(qr => qr.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
