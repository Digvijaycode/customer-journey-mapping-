// STEP 1: Required Namespace Imports for Survey System Models
using System.ComponentModel.DataAnnotations;  // For Required and other validation attributes
using System.Text.Json.Serialization;         // For JsonIgnore attribute

namespace EshopBackend.Models
{
    /// <summary>
    /// SURVEY ENTITY MODEL
    /// Purpose: Represents customer satisfaction surveys with advanced question management
    /// Database Table: Surveys
    /// 
    /// Key Features:
    /// - Survey metadata and lifecycle management
    /// - Active/inactive status for survey control
    /// - One-to-many relationships with questions and responses
    /// - Supports complex survey structures with multiple question types
    /// </summary>
    public class Survey
    {
        /// <summary>
        /// PRIMARY KEY: Unique identifier for the survey
        /// </summary>
        public int Id { get; set; }
        
        /// <summary>
        /// SURVEY TITLE: Display name for the survey
        /// Required field, shown to users in survey selection
        /// </summary>
        [Required]
        public string Title { get; set; } = string.Empty;
        
        /// <summary>
        /// SURVEY DESCRIPTION: Detailed explanation of survey purpose
        /// Required field, provides context for survey participants
        /// </summary>
        [Required]
        public string Description { get; set; } = string.Empty;
        
        /// <summary>
        /// SURVEY STATUS: Whether survey is currently accepting responses
        /// True = active and accepting responses, False = inactive/archived
        /// Used to control survey availability without deletion
        /// </summary>
        public bool IsActive { get; set; } = true;
        
        /// <summary>
        /// CREATION TIMESTAMP: When survey was first created
        /// Used for survey lifecycle management and ordering
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        /// <summary>
        /// UPDATE TIMESTAMP: When survey was last modified
        /// Nullable - only set when survey is actually updated
        /// </summary>
        public DateTime? UpdatedAt { get; set; }
        
        /// <summary>
        /// NAVIGATION PROPERTY: Collection of questions in this survey
        /// One-to-Many: Survey -> SurveyQuestions
        /// Questions are ordered by the Order property
        /// </summary>
        public ICollection<SurveyQuestion> Questions { get; set; } = new List<SurveyQuestion>();
        
        /// <summary>
        /// NAVIGATION PROPERTY: Collection of responses to this survey
        /// One-to-Many: Survey -> SurveyResponses
        /// Used for analytics and response management
        /// </summary>
        public ICollection<SurveyResponse> Responses { get; set; } = new List<SurveyResponse>();
    }

    /// <summary>
    /// SURVEY QUESTION ENTITY MODEL
    /// Purpose: Represents individual questions within surveys with flexible question types
    /// Database Table: SurveyQuestions
    /// 
    /// Supported Question Types:
    /// - "multiple_choice": Single selection from options
    /// - "checkbox": Multiple selections from options
    /// - "scale": Numeric rating scale (e.g., 1-5 satisfaction)
    /// - "text": Open-ended text response
    /// - "ranking": Rank items in order of preference
    /// - "yes_no": Binary yes/no response
    /// 
    /// Features:
    /// - Flexible configuration for different question types
    /// - JSON storage for complex data (options, scale labels)
    /// - Customer journey categorization for analytics
    /// - Order management for question sequencing
    /// </summary>
    public class SurveyQuestion
    {
        /// <summary>
        /// PRIMARY KEY: Unique identifier for the question
        /// </summary>
        public int Id { get; set; }
        
        /// <summary>
        /// QUESTION TEXT: The actual question being asked
        /// Required field, displayed to survey participants
        /// </summary>
        [Required]
        public string Text { get; set; } = string.Empty;
        
        /// <summary>
        /// QUESTION TYPE: Determines how the question is presented and answered
        /// Required field, controls frontend rendering and response processing
        /// Valid values: "multiple_choice", "scale", "text", "ranking", "yes_no", "checkbox"
        /// </summary>
        [Required]
        public string QuestionType { get; set; } = string.Empty;
        
        /// <summary>
        /// QUESTION OPTIONS: JSON string containing multiple choice/checkbox options
        /// Used for multiple_choice and checkbox question types
        /// Example: ["Option 1", "Option 2", "Option 3"]
        /// Deserialized in controllers for frontend consumption
        /// </summary>
        public string? Options { get; set; }
        
        /// <summary>
        /// SCALE MINIMUM: Minimum value for scale questions
        /// Used with scale question types (e.g., 1 for 1-5 satisfaction scale)
        /// </summary>
        public int? MinValue { get; set; }
        
        /// <summary>
        /// SCALE MAXIMUM: Maximum value for scale questions
        /// Used with scale question types (e.g., 5 for 1-5 satisfaction scale)
        /// </summary>
        public int? MaxValue { get; set; }
        
        /// <summary>
        /// SCALE LABELS: JSON string mapping scale values to descriptive labels
        /// Example: {"1": "Very Dissatisfied", "3": "Neutral", "5": "Very Satisfied"}
        /// Enhances user experience by providing context for numeric scales
        /// </summary>
        public string? ScaleLabels { get; set; }
        
        /// <summary>
        /// REQUIRED FLAG: Whether question must be answered to complete survey
        /// Used for form validation and completion requirements
        /// </summary>
        public bool IsRequired { get; set; } = true;
        
        /// <summary>
        /// QUESTION ORDER: Sequence position within the survey
        /// Used for ordering questions in surveys
        /// Lower numbers appear first
        /// </summary>
        public int Order { get; set; }
        
        /// <summary>
        /// CUSTOMER JOURNEY CATEGORY: Groups questions by journey stage
        /// Examples: "awareness", "consideration", "purchase", "post_purchase", "support"
        /// Used for customer journey analytics and stage-based analysis
        /// </summary>
        public string Category { get; set; } = string.Empty;
        
        /// <summary>
        /// SUB-CATEGORY: Optional additional categorization within main category
        /// Provides more granular analytics grouping
        /// </summary>
        public string? SubCategory { get; set; }
        
        /// <summary>
        /// SURVEY RELATIONSHIP: Links question to parent survey
        /// Foreign key to Surveys table
        /// </summary>
        public int SurveyId { get; set; }
        
        /// <summary>
        /// SURVEY NAVIGATION: Navigation property to parent Survey
        /// JsonIgnore prevents serialization loops
        /// </summary>
        [JsonIgnore]
        public Survey? Survey { get; set; }
        
        /// <summary>
        /// NAVIGATION PROPERTY: Collection of responses to this question
        /// One-to-Many: SurveyQuestion -> QuestionResponses
        /// Used for question-specific analytics
        /// </summary>
        public ICollection<QuestionResponse> QuestionResponses { get; set; } = new List<QuestionResponse>();
    }

    /// <summary>
    /// SURVEY RESPONSE ENTITY MODEL
    /// Purpose: Represents a user's complete response to a survey
    /// Database Table: SurveyResponses
    /// 
    /// Key Features:
    /// - Tracks survey completion status and timing
    /// - Links responses to users and products for analytics
    /// - Stores metadata (device info, demographics) as JSON
    /// - Supports both authenticated and anonymous responses
    /// - One-to-many relationship with individual question responses
    /// 
    /// Analytics Applications:
    /// - User journey tracking across surveys
    /// - Product-specific satisfaction analysis
    /// - Demographics-based insights
    /// - Response completion and abandonment analysis
    /// </summary>
    public class SurveyResponse
    {
        /// <summary>
        /// PRIMARY KEY: Unique identifier for the survey response
        /// </summary>
        public int Id { get; set; }
        
        /// <summary>
        /// START TIMESTAMP: When user began the survey
        /// Used for calculating completion time and session analytics
        /// </summary>
        public DateTime StartedAt { get; set; } = DateTime.UtcNow;
        
        /// <summary>
        /// COMPLETION TIMESTAMP: When user finished the survey
        /// Nullable - only set when survey is actually completed
        /// Used with StartedAt to calculate completion duration
        /// </summary>
        public DateTime? CompletedAt { get; set; }
        
        /// <summary>
        /// COMPLETION STATUS: Whether survey was fully completed
        /// False for abandoned/partial responses, True for complete submissions
        /// Used for filtering complete responses in analytics
        /// </summary>
        public bool IsCompleted { get; set; } = false;
        
        /// <summary>
        /// DEVICE METADATA: JSON string containing device/browser information
        /// Examples: browser type, device type, screen resolution, etc.
        /// Used for technical analytics and user experience optimization
        /// </summary>
        public string? DeviceInfo { get; set; }
        
        /// <summary>
        /// DEMOGRAPHICS DATA: JSON string containing user demographic information
        /// Examples: age range, location, gender, income bracket, etc.
        /// Used for demographic-based analytics and market research
        /// Anonymous collection when user is not authenticated
        /// </summary>
        public string? Demographics { get; set; }
        
        // FOREIGN KEY RELATIONSHIPS
        
        /// <summary>
        /// SURVEY RELATIONSHIP: Links response to the survey that was answered
        /// Foreign key to Surveys table
        /// Used for grouping responses by survey
        /// </summary>
        public int SurveyId { get; set; }
        
        /// <summary>
        /// SURVEY NAVIGATION: Navigation property to parent Survey
        /// JsonIgnore prevents serialization loops
        /// </summary>
        [JsonIgnore]
        public Survey? Survey { get; set; }
        
        /// <summary>
        /// USER RELATIONSHIP: Links response to authenticated user (optional)
        /// Nullable foreign key to Users table
        /// Null for anonymous survey responses
        /// Used for user journey tracking and personalized analytics
        /// </summary>
        public int? UserId { get; set; }
        
        /// <summary>
        /// USER NAVIGATION: Navigation property to User entity
        /// JsonIgnore prevents serialization loops
        /// Null for anonymous responses
        /// </summary>
        [JsonIgnore]
        public User? User { get; set; }
        
        /// <summary>
        /// PRODUCT RELATIONSHIP: Links response to specific product (optional)
        /// Nullable foreign key to Products table
        /// Used for product-specific satisfaction analysis
        /// Enables product comparison and improvement insights
        /// </summary>
        public int? ProductId { get; set; }
        
        /// <summary>
        /// PRODUCT NAVIGATION: Navigation property to Product entity
        /// JsonIgnore prevents serialization loops
        /// Used for product analytics when response is product-specific
        /// </summary>
        [JsonIgnore]
        public Product? Product { get; set; }
        
        /// <summary>
        /// NAVIGATION PROPERTY: Collection of individual question responses
        /// One-to-Many: SurveyResponse -> QuestionResponses
        /// Contains all answers given in this survey response
        /// </summary>
        public ICollection<QuestionResponse> QuestionResponses { get; set; } = new List<QuestionResponse>();
    }

    /// <summary>
    /// QUESTION RESPONSE ENTITY MODEL
    /// Purpose: Represents a user's answer to a specific survey question
    /// Database Table: QuestionResponses
    /// 
    /// Key Features:
    /// - Flexible response storage for different question types
    /// - Text responses for open-ended questions
    /// - Numeric responses for scale/rating questions
    /// - JSON storage for complex responses (multiple choice, ranking)
    /// - Response timing for analytics
    /// 
    /// Response Type Mapping:
    /// - TextResponse: text, yes_no questions
    /// - NumericResponse: scale, numeric questions
    /// - SelectedOptions: multiple_choice, checkbox, ranking questions (JSON)
    /// </summary>
    public class QuestionResponse
    {
        /// <summary>
        /// PRIMARY KEY: Unique identifier for the question response
        /// </summary>
        public int Id { get; set; }
        
        /// <summary>
        /// TEXT ANSWER: Used for text and yes_no question types
        /// Stores open-ended responses, comments, and simple text answers
        /// Examples: "Great product", "Yes", "Excellent customer service"
        /// </summary>
        public string? TextResponse { get; set; }
        
        /// <summary>
        /// NUMERIC ANSWER: Used for scale and numeric question types
        /// Stores satisfaction ratings, numeric inputs, and scale responses
        /// Examples: 5 (for 1-5 satisfaction), 27 (for age), 3 (for rating)
        /// Critical for quantitative analytics and satisfaction metrics
        /// </summary>
        public int? NumericResponse { get; set; }
        
        /// <summary>
        /// COMPLEX ANSWER: JSON string for multiple choice, checkbox, and ranking responses
        /// Examples:
        /// - Multiple choice: "\"Option 2\""
        /// - Checkbox: "[\"Option 1\", \"Option 3\"]"
        /// - Ranking: "{\"Item 1\": 1, \"Item 2\": 3, \"Item 3\": 2}"
        /// Deserialized in controllers for analytics processing
        /// </summary>
        public string? SelectedOptions { get; set; }
        
        /// <summary>
        /// RESPONSE TIMESTAMP: When this specific question was answered
        /// Used for response timing analytics and question difficulty assessment
        /// Can help identify questions that take longer to answer
        /// </summary>
        public DateTime ResponseTime { get; set; } = DateTime.UtcNow;
        
        // FOREIGN KEY RELATIONSHIPS
        
        /// <summary>
        /// SURVEY RESPONSE RELATIONSHIP: Links to parent survey response
        /// Foreign key to SurveyResponses table
        /// Groups all question answers within a single survey submission
        /// </summary>
        public int SurveyResponseId { get; set; }
        
        /// <summary>
        /// SURVEY RESPONSE NAVIGATION: Navigation property to parent SurveyResponse
        /// JsonIgnore prevents serialization loops
        /// </summary>
        [JsonIgnore]
        public SurveyResponse? SurveyResponse { get; set; }
        
        /// <summary>
        /// QUESTION RELATIONSHIP: Links to the specific question being answered
        /// Foreign key to SurveyQuestions table
        /// Used for question-specific analytics and response validation
        /// </summary>
        public int QuestionId { get; set; }
        
        /// <summary>
        /// QUESTION NAVIGATION: Navigation property to SurveyQuestion entity
        /// JsonIgnore prevents serialization loops
        /// Used for accessing question metadata in analytics
        /// </summary>
        [JsonIgnore]
        public SurveyQuestion? Question { get; set; }
    }
}
