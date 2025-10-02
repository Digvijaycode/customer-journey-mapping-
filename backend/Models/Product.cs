// STEP 1: Required Namespace Imports for Product Entity
using System.ComponentModel.DataAnnotations;  // For Required attribute validation
using System.Text.Json.Serialization;         // For JsonIgnore attribute

namespace EshopBackend.Models
{
    /// <summary>
    /// PRODUCT ENTITY MODEL
    /// Purpose: Represents mobile products in the e-shop catalog
    /// Database Table: Products
    /// 
    /// Business Rules:
    /// 
    /// Key Features:
    /// - Core product information (name, brand, model, camera megapixels)
    /// - Camera specifications for mobile device comparison
    /// - Optional descriptive content (description, image)
    /// - Navigation to product reviews for analytics
    /// - Used in survey responses for product-specific analysis
    public class Product
    {

        public int Id { get; set; }
        [Required] 
        public string Name { get; set; } = string.Empty;
        [Required] 
        public string Brand { get; set; } = string.Empty;

        [Required] 
        public string Model { get; set; } = string.Empty;

        public string Category { get; set; } = string.Empty;

        public int CameraMegapixels { get; set; }
        public string? Description { get; set; }

        public string? ImageUrl { get; set; }
        [JsonIgnore]
        public List<Review> Reviews { get; set; } = new();
    }
}
