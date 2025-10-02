using System.Text.Json.Serialization;

namespace EshopBackend.Models
{
    public class ReviewDto
    {
        public string ProductId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int Rating { get; set; } = 5;
        public List<string> ImageUrls { get; set; } = new List<string>();
        public bool IsVerifiedPurchase { get; set; } = true;

        // Customer Journey Fields
        public string? Awareness { get; set; }
        public string? Consideration { get; set; }
        public string? PurchaseDecision { get; set; }
        public string? PostPurchase { get; set; }
        public string? Loyalty { get; set; }
        public string? Touchpoints { get; set; }
        public string? Emotions { get; set; }
    }
}
