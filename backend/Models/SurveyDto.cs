namespace EshopBackend.Models
{
    public class SurveyDto
    {
        public int? SurveyId { get; set; }
        public int? ProductId { get; set; }
        public string? ProductIdentifier { get; set; } // Name or model for product lookup
        public Dictionary<string, object> Responses { get; set; } = new();
        public Dictionary<string, object>? Demographics { get; set; }
        public string? DeviceInfo { get; set; }
    }

    public class SurveyQuestionDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public string QuestionType { get; set; } = string.Empty;
        public List<string>? Options { get; set; }
        public int? MinValue { get; set; }
        public int? MaxValue { get; set; }
        public Dictionary<string, string>? ScaleLabels { get; set; }
        public bool IsRequired { get; set; }
        public int Order { get; set; }
        public string Category { get; set; } = string.Empty;
        public string? SubCategory { get; set; }
    }

    public class SurveyResponseSummaryDto
    {
        public int Id { get; set; }
        public string SurveyTitle { get; set; } = string.Empty;
        public string? UserName { get; set; }
        public int? UserId { get; set; }
        public string? ProductName { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public bool IsCompleted { get; set; }
        public int QuestionsAnswered { get; set; }
        public int TotalQuestions { get; set; }
        public Dictionary<string, object>? Demographics { get; set; }
    }

    public class SurveyAnalyticsDto
    {
        public int TotalResponses { get; set; }
        public int CompletedResponses { get; set; }
        public double CompletionRate { get; set; }
        public Dictionary<string, object> CategoryAnalytics { get; set; } = new();
        public Dictionary<string, object> QuestionAnalytics { get; set; } = new();
        public List<Dictionary<string, object>> CustomerJourneyData { get; set; } = new();
    }
}
