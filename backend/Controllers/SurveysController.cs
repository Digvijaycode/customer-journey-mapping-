// STEP 1: Required Namespace Imports for Survey Management System
using EshopBackend.Data;                     // Custom DbContext for database operations
using EshopBackend.Models;                   // Survey, SurveyResponse, QuestionResponse models
using Microsoft.AspNetCore.Authorization;    // JWT authentication and role-based authorization
using Microsoft.AspNetCore.Authentication.JwtBearer; // JWT authentication scheme
using Microsoft.AspNetCore.Mvc;              // Core MVC framework for API controllers
using Microsoft.EntityFrameworkCore;         // Advanced EF Core features and LINQ operations
using System.Text.Json;                      // JSON serialization for complex survey data

namespace EshopBackend.Controllers
{
    /// <summary>
    /// SURVEYS CONTROLLER - Comprehensive Survey Management and Analytics System
    /// Purpose: Manages customer satisfaction surveys with advanced analytics capabilities
    /// Route Base: /api/surveys
    /// 
    /// Key Features:
    /// - Survey creation and management (admin functions)
    /// - Survey response collection and processing
    /// - Advanced analytics including customer journey tracking
    /// - Brand comparison and satisfaction metrics
    /// - User-specific journey analytics
    /// - Support for multiple question types (scale, multiple choice, ranking, text)
    /// 
    /// Authentication: Mixed access - public surveys, authenticated responses, admin management
    /// Analytics Scope: Individual user journeys, brand comparisons, category breakdowns
    /// </summary>
    [ApiController]                  // Enables automatic model validation and API conventions
    [Route("api/[controller]")]     // Maps to /api/surveys
    public class SurveysController : ControllerBase
    {
        // STEP 2: Dependency Injection Field
        private readonly EshopDbContext _db;

        /// <summary>
        /// STEP 3: Constructor with Dependency Injection
        /// </summary>
        /// <param name="db">Database context for survey and response management</param>
        public SurveysController(EshopDbContext db)
        {
            _db = db;
        }

        /// <summary>
        /// STEP 4: Get All Active Surveys Endpoint
        /// Route: GET /api/surveys
        /// Purpose: Retrieves all active surveys with their questions for survey selection
        /// Access: Public (no authentication required)
        /// Use Case: Survey listing page, survey selection dropdown
        /// </summary>
        [HttpGet]                           // Maps to GET /api/surveys
        public async Task<IActionResult> GetAllSurveys()
        {
            try
            {
                // STEP 4.1: Query Active Surveys with Questions
                var surveys = await _db.Surveys
                    .Where(s => s.IsActive)                      // Only active surveys
                    .Include(s => s.Questions.OrderBy(q => q.Order)) // Include questions in order
                    .OrderByDescending(s => s.CreatedAt)         // Newest surveys first
                    .ToListAsync();

                return Ok(surveys);
            }
            catch (Exception ex)
            {
                // STEP 4.2: Error Handling and Logging
                Console.WriteLine($"Error fetching surveys: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 5: Get Active Survey Endpoint
        /// Route: GET /api/surveys/active
        /// Purpose: Retrieves the most recent active survey with formatted questions
        /// Access: Public (no authentication required)
        /// Features: JSON deserialization of question options and scale labels
        /// Returns: Formatted survey ready for frontend consumption
        /// </summary>
        [HttpGet("active")]                 // Maps to GET /api/surveys/active
        public async Task<IActionResult> GetActiveSurvey()
        {
            try
            {
                // STEP 5.1: Find Most Recent Active Survey
                var activeSurvey = await _db.Surveys
                    .Where(s => s.IsActive)                      // Only active surveys
                    .Include(s => s.Questions.OrderBy(q => q.Order)) // Include ordered questions
                    .OrderByDescending(s => s.CreatedAt)         // Get most recent
                    .FirstOrDefaultAsync();

                if (activeSurvey == null)
                {
                    return NotFound(new { message = "No active survey found" });
                }

                // STEP 5.2: Format Survey with Deserialized Question Data
                // Parse JSON strings in question options and scale labels for frontend use
                var surveyDto = new
                {
                    activeSurvey.Id,
                    activeSurvey.Title,
                    activeSurvey.Description,
                    Questions = activeSurvey.Questions.Select(q => new SurveyQuestionDto
                    {
                        Id = q.Id,
                        Text = q.Text,
                        QuestionType = q.QuestionType,
                        
                        // STEP 5.3: Deserialize JSON Options for Multiple Choice Questions
                        Options = string.IsNullOrEmpty(q.Options) ? null : 
                            JsonSerializer.Deserialize<List<string>>(q.Options),
                            
                        // STEP 5.4: Scale Question Configuration
                        MinValue = q.MinValue,
                        MaxValue = q.MaxValue,
                        
                        // STEP 5.5: Deserialize Scale Labels (e.g., "1": "Very Dissatisfied", "5": "Very Satisfied")
                        ScaleLabels = string.IsNullOrEmpty(q.ScaleLabels) ? null : 
                            JsonSerializer.Deserialize<Dictionary<string, string>>(q.ScaleLabels),
                            
                        // STEP 5.6: Question Metadata
                        IsRequired = q.IsRequired,
                        Order = q.Order,
                        Category = q.Category,        // Customer journey stage (awareness, consideration, etc.)
                        SubCategory = q.SubCategory
                    }).ToList()
                };

                return Ok(surveyDto);
            }
            catch (Exception ex)
            {
                // STEP 5.7: Error Handling for JSON Deserialization and Database Issues
                Console.WriteLine($"Error fetching active survey: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 6: Get Specific Survey by ID Endpoint
        /// Route: GET /api/surveys/{id}
        /// Purpose: Retrieves a specific survey with formatted questions by unique identifier
        /// Access: Public (no authentication required)
        /// Features: JSON deserialization of question options and scale labels, active survey filtering
        /// </summary>
        /// <param name="id">Survey ID to retrieve</param>
        [HttpGet("{id:int}")]              // Maps to GET /api/surveys/123 (integer constraint)
        public async Task<IActionResult> GetSurvey(int id)
        {
            try
            {
                // STEP 6.1: Find Survey with Questions
                var survey = await _db.Surveys
                    .Include(s => s.Questions.OrderBy(q => q.Order)) // Include ordered questions
                    .FirstOrDefaultAsync(s => s.Id == id && s.IsActive); // Only active surveys

                if (survey == null)
                {
                    return NotFound(new { message = "Survey not found" });
                }

                // STEP 6.2: Format Survey Response with Deserialized Question Data
                // Same formatting as GetActiveSurvey for consistency
                var surveyDto = new
                {
                    survey.Id,
                    survey.Title,
                    survey.Description,
                    Questions = survey.Questions.Select(q => new SurveyQuestionDto
                    {
                        Id = q.Id,
                        Text = q.Text,
                        QuestionType = q.QuestionType,
                        
                        // STEP 6.3: Deserialize JSON Options for Frontend
                        Options = string.IsNullOrEmpty(q.Options) ? null : 
                            JsonSerializer.Deserialize<List<string>>(q.Options),
                            
                        MinValue = q.MinValue,
                        MaxValue = q.MaxValue,
                        
                        // STEP 6.4: Deserialize Scale Labels for User Experience
                        ScaleLabels = string.IsNullOrEmpty(q.ScaleLabels) ? null : 
                            JsonSerializer.Deserialize<Dictionary<string, string>>(q.ScaleLabels),
                            
                        IsRequired = q.IsRequired,
                        Order = q.Order,
                        Category = q.Category,
                        SubCategory = q.SubCategory
                    }).ToList()
                };

                return Ok(surveyDto);
            }
            catch (Exception ex)
            {
                // STEP 6.5: Error Handling for JSON Processing and Database Issues
                Console.WriteLine($"Error fetching survey {id}: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 7: Submit Survey Response Endpoint
        /// Route: POST /api/surveys/responses
        /// Purpose: Processes and saves complete survey responses with complex question handling
        /// Access: Public (anonymous responses allowed) and Authenticated (user tracking)
        /// 
        /// Complex Features:
        /// - Multiple question type handling (scale, multiple choice, ranking, text)
        /// - Product association by name/model or ID
        /// - User association for authenticated responses
        /// - Demographics data storage
        /// - Dynamic response processing based on question type
        /// </summary>
        /// <param name="surveyDto">Complete survey response data</param>
        [HttpPost("responses")]             // Maps to POST /api/surveys/responses
        public async Task<IActionResult> SubmitSurveyResponse(SurveyDto surveyDto)
        {
            try
            {
                // STEP 7.1: Validate Survey Exists
                var survey = await _db.Surveys
                    .Include(s => s.Questions)               // Need questions for response processing
                    .FirstOrDefaultAsync(s => s.Id == surveyDto.SurveyId);

                if (survey == null)
                {
                    return BadRequest(new { message = "Survey not found" });
                }

                // STEP 7.2: Optional Product Association
                // Allows linking survey responses to specific products for analysis
                Product? product = null;
                if (!string.IsNullOrEmpty(surveyDto.ProductIdentifier))
                {
                    // Find product by name or model (flexible product identification)
                    product = await _db.Products.FirstOrDefaultAsync(p => 
                        p.Name.ToLower() == surveyDto.ProductIdentifier.ToLower() || 
                        p.Model.ToLower() == surveyDto.ProductIdentifier.ToLower());
                }
                else if (surveyDto.ProductId.HasValue)
                {
                    // Direct product ID lookup
                    product = await _db.Products.FirstOrDefaultAsync(p => p.Id == surveyDto.ProductId);
                }

                // STEP 7.3: Optional User Association
                // Link response to user if authenticated (enables user journey tracking)
                User? user = null;
                if (User?.Identity?.IsAuthenticated == true)
                {
                    var userEmail = User.Identity.Name;
                    user = await _db.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                }

                // STEP 7.4: Create Main Survey Response Record
                var surveyResponse = new SurveyResponse
                {
                    SurveyId = survey.Id,
                    UserId = user?.Id,                       // Null for anonymous responses
                    ProductId = product?.Id,                 // Null if no product specified
                    StartedAt = DateTime.UtcNow,
                    CompletedAt = DateTime.UtcNow,
                    IsCompleted = true,
                    DeviceInfo = surveyDto.DeviceInfo,       // Device/browser information
                    
                    // STEP 7.5: Serialize Demographics Data
                    Demographics = surveyDto.Demographics != null ? 
                        JsonSerializer.Serialize(surveyDto.Demographics) : null
                };

                _db.SurveyResponses.Add(surveyResponse);
                await _db.SaveChangesAsync();                // Save to get response ID

                // STEP 7.6: Process Individual Question Responses
                foreach (var responseKvp in surveyDto.Responses)
                {
                    var questionId = int.Parse(responseKvp.Key);
                    var question = survey.Questions.FirstOrDefault(q => q.Id == questionId);
                    
                    if (question != null)
                    {
                        var questionResponse = new QuestionResponse
                        {
                            SurveyResponseId = surveyResponse.Id,
                            QuestionId = questionId,
                            ResponseTime = DateTime.UtcNow
                        };

                        // STEP 7.7: Handle Different Question Types with Appropriate Data Storage
                        switch (question.QuestionType.ToLower())
                        {
                            case "scale":
                            case "numeric":
                                // STEP 7.8: Process Numeric Responses (satisfaction scales, ratings)
                                if (responseKvp.Value is JsonElement jsonElement && jsonElement.ValueKind == JsonValueKind.Number)
                                {
                                    questionResponse.NumericResponse = jsonElement.GetInt32();
                                }
                                else if (int.TryParse(responseKvp.Value?.ToString(), out int numValue))
                                {
                                    questionResponse.NumericResponse = numValue;
                                }
                                break;

                            case "multiple_choice":
                            case "checkbox":
                                // STEP 7.9: Process Selection Responses (serialize arrays/objects)
                                questionResponse.SelectedOptions = JsonSerializer.Serialize(responseKvp.Value);
                                break;
                                
                            case "ranking":
                                // STEP 7.10: Process Ranking Responses (complex object handling)
                                try
                                {
                                    // Handle ranking responses which come as a dictionary of item->rank
                                    if (responseKvp.Value is JsonElement element && element.ValueKind == JsonValueKind.Object)
                                    {
                                        var rankingResponses = JsonSerializer.Deserialize<Dictionary<string, int>>(element.GetRawText());
                                        questionResponse.SelectedOptions = JsonSerializer.Serialize(rankingResponses);
                                    }
                                    else
                                    {
                                        questionResponse.SelectedOptions = JsonSerializer.Serialize(responseKvp.Value);
                                    }
                                }
                                catch (Exception ex)
                                {
                                    Console.WriteLine($"Error processing ranking response: {ex.Message}");
                                    questionResponse.SelectedOptions = "{}";  // Fallback to empty object
                                }
                                break;

                            case "text":
                            case "yes_no":
                            default:
                                // STEP 7.11: Process Text Responses (comments, open-ended questions)
                                questionResponse.TextResponse = responseKvp.Value?.ToString();
                                break;
                        }

                        _db.QuestionResponses.Add(questionResponse);
                    }
                }

                // STEP 7.12: Save All Question Responses
                await _db.SaveChangesAsync();

                Console.WriteLine($"Survey response created successfully with ID: {surveyResponse.Id}");
                return Ok(new { 
                    message = "Survey response submitted successfully", 
                    responseId = surveyResponse.Id 
                });
            }
            catch (Exception ex)
            {
                // STEP 7.13: Comprehensive Error Handling for Complex Survey Processing
                Console.WriteLine($"Error submitting survey response: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 8: Get User's Survey Responses Endpoint (Authenticated)
        /// Route: GET /api/surveys/responses/user
        /// Purpose: Retrieves all survey responses submitted by the authenticated user
        /// Access: Authenticated users only (JWT Bearer token required)
        /// Features: Complete response history with questions and formatted answers
        /// </summary>
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)] // Explicit JWT auth
        [HttpGet("responses/user")]        // Maps to GET /api/surveys/responses/user
        public async Task<IActionResult> GetUserSurveyResponses()
        {
            // STEP 8.1: Debug Logging for Authentication Issues
            Console.WriteLine("GetUserSurveyResponses endpoint hit");
            
            try
            {
                // STEP 8.2: Validate User Context
                if (User == null)
                {
                    Console.WriteLine("User is null");
                    return Unauthorized(new { message = "No user context" });
                }

                // STEP 8.3: Extract and Validate User Identity
                Console.WriteLine($"User Identity: {User.Identity?.Name}");
                Console.WriteLine($"Is Authenticated: {User.Identity?.IsAuthenticated}");
                
                var userEmail = User?.Identity?.Name;
                if (string.IsNullOrEmpty(userEmail))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                // STEP 8.4: Find User in Database
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
                if (user == null)
                {
                    return NotFound(new { message = "User not found" });
                }

                // STEP 8.5: Query User's Survey Responses with Full Related Data
                var responses = await _db.SurveyResponses
                    .Include(r => r.Survey)                  // Include survey details
                        .ThenInclude(s => s.Questions)       // Include all survey questions
                    .Include(r => r.QuestionResponses)       // Include user's answers
                    .Where(r => r.UserId == user.Id)         // Filter by current user
                    .OrderByDescending(r => r.CompletedAt)   // Most recent first
                    .ToListAsync();

                // STEP 8.6: Format Response Data for Frontend Consumption
                var responseDtos = responses.Select(r => new
                {
                    r.Id,
                    SurveyTitle = r.Survey?.Title ?? "Unknown Survey",
                    r.StartedAt,
                    r.CompletedAt,
                    
                    // STEP 8.7: Create Question Dictionary for Easy Access
                    // Maps question IDs to question objects for frontend reference
                    Questions = r.Survey?.Questions?.ToDictionary(q => q.Id.ToString(), q => q) ?? 
                                new Dictionary<string, SurveyQuestion>(),
                    
                    // STEP 8.8: Create Response Dictionary with Formatted Answers
                    // creates key(question) -> value(answer) pairs
                    Responses = r.QuestionResponses?.ToDictionary(
                        qr => qr.QuestionId.ToString(),
                        qr => GetFormattedResponse(qr)      // Helper method for response formattingIf it’s a numeric response (like a rating), it returns the number.
                                                            // If it’s a multiple-choice or ranking response, it deserializes the JSON string into an object or array.
                                                            // If it’s a text response, it returns the text string.
                    ) ?? new Dictionary<string, object>()
                }).ToList();

                return Ok(responseDtos);
            }
            catch (Exception ex)
            {
                // STEP 8.9: Comprehensive Error Handling
                Console.WriteLine($"Error fetching user survey responses: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 9: Test Connection Endpoint (Development)
        /// Route: GET /api/surveys/test-connection
        /// Purpose: Simple endpoint to verify backend connectivity and basic functionality
        /// Access: Public (no authentication required)
        /// Use Case: Frontend connectivity testing, health checks, debugging
        /// </summary>
        [HttpGet("test-connection")]       // Maps to GET /api/surveys/test-connection
        public IActionResult TestConnection()
        {
            return Ok(new { 
                message = "Backend connection successful",
                timestamp = DateTime.UtcNow,
                server = "localhost:5276"
            });
        }

        /// <summary>
        /// STEP 10: Debug Surveys Endpoint (Development)
        /// Route: GET /api/surveys/debug
        /// Purpose: Development endpoint to inspect survey data and troubleshoot issues
        /// Access: Public (should be restricted in production)
        /// Returns: All surveys with active/inactive counts for debugging
        /// </summary>
        [HttpGet("debug")]                 // Maps to GET /api/surveys/debug
        public async Task<IActionResult> DebugSurveys()
        {
            try
            {
                // STEP 10.1: Retrieve All Survey Data for Inspection
                var allSurveys = await _db.Surveys.ToListAsync();
                var activeSurveys = await _db.Surveys.Where(s => s.IsActive).ToListAsync();
                
                return Ok(new { 
                    AllSurveys = allSurveys,
                    ActiveSurveys = activeSurveys,
                    TotalCount = allSurveys.Count,
                    ActiveCount = activeSurveys.Count
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        /// STEP 11: Response Formatting Helper Method
        /// Purpose: Converts QuestionResponse data to appropriate format based on response type
        /// Used by: GetUserSurveyResponses and other methods that need formatted responses
        /// Response Type Handling:
        /// - Numeric responses: Return as integer
        /// - JSON responses: Deserialize to object/array
        /// - Text responses: Return as string
        /// <param name="qr">QuestionResponse entity to format</param>
        /// <returns>Formatted response value appropriate for frontend consumption</returns>
        private object GetFormattedResponse(QuestionResponse qr)
        {
            // STEP 11.1: Handle Numeric Responses (scale, rating questions)
            if (qr.NumericResponse.HasValue)
                return qr.NumericResponse.Value;
            
            // STEP 11.2: Handle Complex JSON Responses (multiple choice, ranking, etc.)
            if (!string.IsNullOrEmpty(qr.SelectedOptions))
            {
                try
                {
                    // Attempt to deserialize JSON to object for frontend use
                    return JsonSerializer.Deserialize<object>(qr.SelectedOptions);
                }
                catch
                {
                    // Fallback to raw string if JSON parsing fails
                    return qr.SelectedOptions;
                }
            }
            
            // STEP 11.3: Handle Text Responses (open-ended, yes/no questions)
            return qr.TextResponse ?? "";
        }


        /// STEP 12: Get All Survey Responses Endpoint (Admin Analytics)
        /// Route: GET /api/surveys/responses
        /// Purpose: Retrieves all survey responses for administrative analysis and reporting
        /// Access: Public (should be admin-only in production - uncomment [Authorize(Roles = "admin")])
        /// Features: Complete response summaries with user, product, and completion data
        // [Authorize(Roles = "admin")]    // Uncomment for production
        [HttpGet("responses")]             // Maps to GET /api/surveys/responses
        public async Task<IActionResult> GetAllSurveyResponses()
        {
            try
            {
                // STEP 12.1: Query All Survey Responses with Complete Related Data
                var responses = await _db.SurveyResponses
                    .Include(r => r.Survey)                  // Survey details
                    .Include(r => r.User)                    // User information
                    .Include(r => r.Product)                 // Product details if applicable
                    .Include(r => r.QuestionResponses)       // Individual answers
                        .ThenInclude(qr => qr.Question)      // Question details for each answer
                    .OrderByDescending(r => r.CompletedAt)   // Most recent first
                    .ToListAsync();

                // STEP 12.2: Create Summary DTOs for Admin Dashboard
                var responseSummaries = responses.Select(r => new SurveyResponseSummaryDto
                {
                    Id = r.Id,
                    SurveyTitle = r.Survey?.Title ?? "Unknown Survey",
                    UserName = r.User?.Name,                 // Null for anonymous responses
                    UserId = r.UserId,                       // Include User ID for admin analytics
                    ProductName = r.Product?.Name,           // Null if no product specified
                    StartedAt = r.StartedAt,
                    CompletedAt = r.CompletedAt,
                    IsCompleted = r.IsCompleted,
                    QuestionsAnswered = r.QuestionResponses.Count,
                    TotalQuestions = r.Survey?.Questions.Count ?? 0,
                    
                    // STEP 12.3: Deserialize Demographics for Analysis
                    Demographics = string.IsNullOrEmpty(r.Demographics) ? null :
                        JsonSerializer.Deserialize<Dictionary<string, object>>(r.Demographics)
                }).ToList();

                return Ok(responseSummaries);
            }
            catch (Exception ex)
            {
                // STEP 12.4: Error Handling for Complex Data Queries
                Console.WriteLine($"Error fetching survey responses: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// STEP 13: Survey Analytics Overview Endpoint
        /// Route: GET /api/surveys/analytics
        /// Purpose: Provides high-level analytics and insights across all survey data
        /// Access: Public (should be admin-only in production)
        /// Features: Completion rates, category analytics, response trends
        // [Authorize(Roles = "admin")]    // Uncomment for production
        [HttpGet("analytics")]             // Maps to GET /api/surveys/analytics
        public async Task<IActionResult> GetSurveyAnalytics()
        {
            try
            {
                // STEP 13.1: Load All Survey Response Data for Analysis
                var responses = await _db.SurveyResponses
                    .Include(r => r.QuestionResponses)
                        .ThenInclude(qr => qr.Question)      // Need question categories
                    .Include(r => r.Product)                 // Product data for analytics
                    .ToListAsync();

                // STEP 13.2: Calculate High-Level Metrics
                var analytics = new SurveyAnalyticsDto
                {
                    TotalResponses = responses.Count,
                    CompletedResponses = responses.Count(r => r.IsCompleted),
                    CompletionRate = responses.Count > 0 ? 
                        (double)responses.Count(r => r.IsCompleted) / responses.Count * 100 : 0
                };

                // STEP 13.3: Category-Based Analytics
                var categoryData = new Dictionary<string, object>();
                
                // Group question responses by category (customer journey stages)
                var questionGroups = responses
                    .SelectMany(r => r.QuestionResponses)       // Flatten all responses
                    .GroupBy(qr => qr.Question?.Category ?? "Unknown")
                    .ToList();

                // STEP 13.4: Process Each Category for Detailed Analytics
                foreach (var categoryGroup in questionGroups)
                {
                    var categoryResponses = categoryGroup.ToList();
                    
                    categoryData[categoryGroup.Key] = new
                    {
                        TotalResponses = categoryResponses.Count,
                        
                        // STEP 13.5: Calculate Average Satisfaction for Numeric Questions
                        AvgNumericScore = categoryResponses
                            .Where(cr => cr.NumericResponse.HasValue)
                            .Select(cr => cr.NumericResponse!.Value)
                            .DefaultIfEmpty(0)
                            .Average(),
                        
                        // STEP 13.6: Identify Common Text Responses
                        CommonTextResponses = categoryResponses
                            .Where(cr => !string.IsNullOrEmpty(cr.TextResponse))
                            .GroupBy(cr => cr.TextResponse)
                            .OrderByDescending(g => g.Count())
                            .Take(5)                             // Top 5 most common responses
                            .ToDictionary(g => g.Key ?? "Unknown", g => g.Count())
                    };
                }

                analytics.CategoryAnalytics = categoryData;

                return Ok(analytics);
            }
            catch (Exception ex)
            {
                // STEP 13.7: Analytics Processing Error Handling
                Console.WriteLine($"Error generating survey analytics: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // GET: api/surveys/analytics/user-journey
        // Returns per-user average and count grouped by question category (stage)
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        [HttpGet("analytics/user-journey")]
        public async Task<IActionResult> GetUserJourneyAnalytics([FromQuery] int? userId = null)
        {
            try
            {
                // Determine target user: if userId provided and caller is admin, use it; otherwise use authenticated user
                User? targetUser = null;
                var callerEmail = User?.Identity?.Name;
                if (string.IsNullOrEmpty(callerEmail))
                    return Unauthorized(new { message = "User not authenticated" });

                var caller = await _db.Users.FirstOrDefaultAsync(u => u.Email == callerEmail);
                if (caller == null)
                    return Unauthorized(new { message = "Caller user not found" });

                if (userId.HasValue && (caller.Role ?? "").ToLower() == "admin")
                {
                    targetUser = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId.GetValueOrDefault());
                    if (targetUser == null)
                        return NotFound(new { message = "Target user not found" });
                }
                else
                {
                    targetUser = caller;
                }

                // Load relevant question responses for the user by joining survey responses
                var query = _db.QuestionResponses
                    .Include(qr => qr.Question)
                    .Include(qr => qr.SurveyResponse)
                    .AsQueryable()
                    .Where(qr => qr.SurveyResponse != null && qr.SurveyResponse.UserId == targetUser.Id);

                var responses = await query.ToListAsync();

                // Helper to map text to numeric value when NumericResponse is null
                double? MapToNumber(QuestionResponse qr)
                {
                    if (qr.NumericResponse.HasValue)
                        return qr.NumericResponse.Value;

                    var txt = qr.TextResponse?.Trim();
                    if (string.IsNullOrEmpty(txt))
                        return null;

                    // Try parse as double
                    if (double.TryParse(txt, out var d))
                        return d;

                    // Common textual mappings (case-insensitive)
                    var lowered = txt.ToLowerInvariant();
                    var map = new Dictionary<string, double>
                    {
                        { "very dissatisfied", 1 }, { "dissatisfied", 2 }, { "neutral", 3 }, { "satisfied", 4 }, { "very satisfied", 5 },
                        { "yes", 5 }, { "no", 1 }, { "maybe", 3 }, { "n/a", 0 }, { "na", 0 }
                    };

                    if (map.ContainsKey(lowered))
                        return map[lowered];

                    // Extract any leading number in the text (e.g., "4 - good")
                    var firstNum = System.Text.RegularExpressions.Regex.Match(txt, "\\d+(\\.\\d+)?");
                    if (firstNum.Success && double.TryParse(firstNum.Value, out var found))
                        return found;

                    return null;
                }

                // Group by normalized category names and compute stats
                var grouped = responses
                    .GroupBy(qr => ((qr.Question?.Category ?? "Unknown").Trim()).ToLowerInvariant())
                    .ToDictionary(g => g.Key, g => g.ToList());

                // Ensure all desired stages are present in the result set with zero defaults
                var desiredStages = new List<string> { "awareness", "consideration", "purchase", "post_purchase", "support", "overall" };

                var results = new List<object>();
                foreach (var stage in desiredStages)
                {
                    grouped.TryGetValue(stage, out var list);
                    list ??= new List<QuestionResponse>();

                    var numericValues = list.Select(MapToNumber).Where(v => v.HasValue).Select(v => v!.Value).ToList();

                    var avg = numericValues.Count > 0 ? Math.Round(numericValues.Average(), 2) : 0.0;
                    var sum = numericValues.Count > 0 ? Math.Round(numericValues.Sum(), 2) : 0.0;
                    var count = numericValues.Count;

                    results.Add(new
                    {
                        Category = stage,
                        Average = avg,
                        Sum = sum,
                        Count = count
                    });
                }

                return Ok(new { UserId = targetUser.Id, Analytics = results });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error generating user journey analytics: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }


        /// STEP 14: Brand Analytics Endpoint
        /// Route: GET /api/surveys/analytics/brands
        /// Purpose: Provides satisfaction analytics grouped by product brands
        /// Access: Public (for brand comparison features)
        /// Features: Brand-specific satisfaction scores across customer journey stages
        /// Use Cases: Brand comparison dashboards, competitive analysis, brand performance tracking
        [HttpGet("analytics/brands")]      // Maps to GET /api/surveys/analytics/brands
        public async Task<IActionResult> GetBrandAnalytics()
        {
            try
            {
                // STEP 14.1: Load Survey Responses with Product and Question Data
                var responses = await _db.SurveyResponses
                    .Include(r => r.Product)                 // Need product for brand grouping
                    .Include(r => r.QuestionResponses)       // Need response data
                        .ThenInclude(qr => qr.Question)      // Need question categories
                    .Where(r => r.ProductId.HasValue && r.Product != null) // Only product-specific responses
                    .ToListAsync();

                // STEP 14.2: Group Responses by Brand and Calculate Analytics
                var brandAnalytics = responses
                    .GroupBy(r => r.Product!.Brand)         // Group by product brand
                    .Select(brandGroup => new
                    {
                        Brand = brandGroup.Key,
                        ProductCount = brandGroup.Select(r => r.Product!.Id).Distinct().Count(),
                        TotalResponses = brandGroup.Count(),
                        
                        // STEP 14.3: Calculate Satisfaction Scores by Customer Journey Stage
                        Satisfaction = new Dictionary<string, object>
                        {
                            ["awareness"] = CalculateCategorySatisfaction(brandGroup, "awareness"),
                            ["consideration"] = CalculateCategorySatisfaction(brandGroup, "consideration"),
                            ["purchase"] = CalculateCategorySatisfaction(brandGroup, "purchase"),
                            ["post_purchase"] = CalculateCategorySatisfaction(brandGroup, "post_purchase"),
                            ["support"] = CalculateCategorySatisfaction(brandGroup, "support"),
                            ["overall"] = CalculateOverallSatisfaction(brandGroup)
                        }
                    })
                    .OrderByDescending(b => b.TotalResponses)    // Most responded brands first
                    .ToList();

                return Ok(brandAnalytics);
            }
            catch (Exception ex)
            {
                // STEP 14.4: Brand Analytics Error Handling
                Console.WriteLine($"Error generating brand analytics: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// STEP 15: Category Satisfaction Calculator Helper Method
        /// Purpose: Calculates average satisfaction score for a specific customer journey category
        /// Used by: GetBrandAnalytics for stage-specific brand performance analysis
        /// <param name="brandGroup">Group of survey responses for a specific brand</param>
        /// <param name="category">Customer journey category (awareness, consideration, etc.)</param>
        /// <returns>Average satisfaction score for the category, or 0.0 if no responses</returns>
        private double CalculateCategorySatisfaction(IGrouping<string, SurveyResponse> brandGroup, string category)
        {
            // STEP 15.1: Filter Question Responses by Category
            var categoryResponses = brandGroup
                .SelectMany(r => r.QuestionResponses)           // Flatten all question responses
                .Where(qr => qr.Question != null && 
                           qr.Question.Category.ToLower() == category.ToLower() && 
                           qr.NumericResponse.HasValue)         // Only numeric responses (ratings)
                .Select(qr => qr.NumericResponse!.Value)        // Extract numeric values
                .ToList();

            // STEP 15.2: Calculate Average or Return 0 if No Data
            return categoryResponses.Count > 0 
                ? Math.Round(categoryResponses.Average(), 2)    // Round to 2 decimal places
                : 0.0;
        }

        /// STEP 16: Overall Satisfaction Calculator Helper Method
        /// Purpose: Calculates overall brand satisfaction across all question categories
        /// Used by: GetBrandAnalytics for general brand performance measurement
        /// <param name="brandGroup">Group of survey responses for a specific brand</param>
        /// <returns>Average satisfaction score across all categories</returns>
        private double CalculateOverallSatisfaction(IGrouping<string, SurveyResponse> brandGroup)
        {
            // STEP 16.1: Get All Numeric Responses for the Brand
            var allNumericResponses = brandGroup
                .SelectMany(r => r.QuestionResponses)           // Flatten all responses
                .Where(qr => qr.NumericResponse.HasValue)       // Only numeric ratings
                .Select(qr => qr.NumericResponse!.Value)        // Extract values
                .ToList();

            // STEP 16.2: Calculate Overall Average
            return allNumericResponses.Count > 0 
                ? Math.Round(allNumericResponses.Average(), 2)  // Round to 2 decimal places
                : 0.0;
        }

        /// STEP 17: Create Survey Endpoint (Admin Only)
        /// Route: POST /api/surveys
        /// Purpose: Allows administrators to create new surveys
        /// Access: Admin role required (JWT token with admin role claim)
        /// Features: Basic survey creation with title and description
        [Authorize(Roles = "admin")]       // Admin-only access
        [HttpPost]                         // Maps to POST /api/surveys
        public async Task<IActionResult> CreateSurvey([FromBody] CreateSurveyDto createSurveyDto)
        {
            try
            {
                // STEP 17.1: Create Survey Entity
                var survey = new Survey
                {
                    Title = createSurveyDto.Title,
                    Description = createSurveyDto.Description,
                    IsActive = true,                    // New surveys are active by default
                    CreatedAt = DateTime.UtcNow
                };

                // STEP 17.2: Save to Database
                _db.Surveys.Add(survey);
                await _db.SaveChangesAsync();

                return Ok(new { message = "Survey created successfully", surveyId = survey.Id });
            }
            catch (Exception ex)
            {
                // STEP 17.3: Survey Creation Error Handling
                Console.WriteLine($"Error creating survey: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// STEP 18: Get Specific Survey Response Endpoint
        /// Route: GET /api/surveys/responses/{id}
        /// Purpose: Retrieves detailed information about a specific survey response
        /// Access: Public (should be admin-only or user-owned in production)
        /// Features: Complete response details with questions, answers, and metadata
        [HttpGet("responses/{id:int}")]    // Maps to GET /api/surveys/responses/123
        public async Task<IActionResult> GetSurveyResponse(int id)
        {
            try
            {
                // STEP 18.1: Load Complete Survey Response Data
                var surveyResponse = await _db.SurveyResponses
                    .Include(r => r.Survey)                  // Survey details
                        .ThenInclude(s => s.Questions)       // All survey questions
                    .Include(r => r.User)                    // User information
                    .Include(r => r.Product)                 // Product details
                    .Include(r => r.QuestionResponses)       // Individual answers
                        .ThenInclude(qr => qr.Question)      // Question details for each answer
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (surveyResponse == null)
                {
                    return NotFound(new { message = "Survey response not found" });
                }

                // STEP 18.2: Format Detailed Response Data
                var responseDto = new
                {
                    surveyResponse.Id,
                    SurveyTitle = surveyResponse.Survey?.Title ?? "Unknown Survey",
                    UserName = surveyResponse.User?.Name,
                    UserEmail = surveyResponse.User?.Email,
                    ProductName = surveyResponse.Product?.Name,
                    surveyResponse.StartedAt,
                    surveyResponse.CompletedAt,
                    surveyResponse.IsCompleted,
                    
                    // STEP 18.3: Deserialize Demographics Data
                    Demographics = string.IsNullOrEmpty(surveyResponse.Demographics) ? null :
                        JsonSerializer.Deserialize<Dictionary<string, object>>(surveyResponse.Demographics),
                    
                    // STEP 18.4: Format Questions Dictionary
                    Questions = surveyResponse.Survey?.Questions?.ToDictionary(q => q.Id.ToString(), q => new
                    {
                        q.Id,
                        q.Text,
                        q.QuestionType,
                        q.Category,
                        q.SubCategory,
                        q.MinValue,
                        q.MaxValue,
                        Options = string.IsNullOrEmpty(q.Options) ? null : 
                            JsonSerializer.Deserialize<List<string>>(q.Options),
                        ScaleLabels = string.IsNullOrEmpty(q.ScaleLabels) ? null : 
                            JsonSerializer.Deserialize<Dictionary<string, string>>(q.ScaleLabels),
                    }) as object ?? new Dictionary<string, object>(),
                    
                    // STEP 18.5: Format Question Responses with Details
                    QuestionResponses = surveyResponse.QuestionResponses?.Select(qr => new
                    {
                        qr.Id,
                        qr.QuestionId,
                        qr.NumericResponse,
                        qr.TextResponse,
                        qr.SelectedOptions,
                        qr.ResponseTime,
                        Question = qr.Question != null ? new
                        {
                            qr.Question.Id,
                            qr.Question.Text,
                            qr.Question.QuestionType,
                            qr.Question.Category,
                            qr.Question.SubCategory
                        } : null
                    }).ToList() as object ?? new List<object>()
                };

                return Ok(responseDto);
            }
            catch (Exception ex)
            {
                // STEP 18.6: Detailed Response Retrieval Error Handling
                Console.WriteLine($"Error fetching survey response {id}: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        
        /// STEP 19: Delete Survey Response Endpoint
        /// Route: DELETE /api/surveys/responses/{id}
        /// Purpose: Permanently removes a survey response and all associated question responses
        /// Access: Public (should be admin-only in production)
        /// Features: Cascading deletion of related question responses
        /// <param name="id">Survey response ID to delete</param>
        [HttpDelete("responses/{id:int}")]  // Maps to DELETE /api/surveys/responses/123
        public async Task<IActionResult> DeleteSurveyResponse(int id)
        {
            try
            {
                // STEP 19.1: Find Survey Response with Related Data
                var surveyResponse = await _db.SurveyResponses
                    .Include(r => r.QuestionResponses)      // Include for deletion
                    .FirstOrDefaultAsync(r => r.Id == id);

                if (surveyResponse == null)
                {
                    return NotFound(new { message = "Survey response not found" });
                }

                // STEP 19.2: Delete Related Question Responses First
                // Required due to foreign key constraints
                _db.QuestionResponses.RemoveRange(surveyResponse.QuestionResponses);
                
                // STEP 19.3: Delete Main Survey Response
                _db.SurveyResponses.Remove(surveyResponse);
                
                // STEP 19.4: Save Changes to Database
                await _db.SaveChangesAsync();

                return Ok(new { message = "Survey response deleted successfully" });
            }
            catch (Exception ex)
            {
                // STEP 19.5: Deletion Error Handling
                Console.WriteLine($"Error deleting survey response {id}: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// STEP 20: Seed Test Data Endpoint (DISABLED - Development Only)
        /// Route: POST /api/surveys/seed-test-data
        /// Purpose: Creates realistic test survey responses for development and testing
        /// Access: DISABLED - No longer creates fake data
        /// Features: Removed to ensure clean analytics without fake data
        /// Status: Endpoint disabled per user request
        /// </summary>
        // [HttpPost("seed-test-data")]    // DISABLED: Maps to POST /api/surveys/seed-test-data
        private async Task<IActionResult> SeedTestData_DISABLED()
        {
            try
            {
                // STEP 20.1: Check for Existing Test Data
                // Prevents duplicate test data creation
                var existingResponses = await _db.SurveyResponses.Where(r => r.ProductId.HasValue).CountAsync();
                if (existingResponses > 0)
                {
                    return Ok(new { message = $"Test data already exists. Found {existingResponses} survey responses with products." });
                }

                // STEP 20.2: Load Required Entities for Test Data
                var survey = await _db.Surveys.FirstOrDefaultAsync();        // Get first available survey
                var products = await _db.Products.Take(5).ToListAsync();     // Take 5 products for testing
                var user = await _db.Users.FirstOrDefaultAsync();           // Get first user as test respondent

                if (survey == null || !products.Any() || user == null)
                {
                    return BadRequest(new { message = "Missing required data (survey, products, or users)" });
                }

                // STEP 20.3: Load Survey Questions for Response Generation
                var questions = await _db.SurveyQuestions.Where(q => q.SurveyId == survey.Id).ToListAsync();
                if (!questions.Any())
                {
                    return BadRequest(new { message = "No questions found for the survey" });
                }

                var random = new Random();
                var surveyResponses = new List<SurveyResponse>();

                // STEP 20.4: Generate Survey Responses for Each Product
                foreach (var product in products)
                {
                    // STEP 20.4.1: Create Survey Response with Random Timing
                    var surveyResponse = new SurveyResponse
                    {
                        SurveyId = survey.Id,
                        ProductId = product.Id,
                        UserId = user.Id,
                        StartedAt = DateTime.UtcNow.AddDays(-random.Next(1, 30)),   // Random start date (1-30 days ago)
                        CompletedAt = DateTime.UtcNow.AddDays(-random.Next(1, 30)), // Random completion date
                        IsCompleted = true                                          // Mark as completed for analytics
                    };

                    // STEP 20.4.2: Save Survey Response to Get ID
                    _db.SurveyResponses.Add(surveyResponse);
                    await _db.SaveChangesAsync(); // Save to get the ID for question responses

                    // STEP 20.4.3: Generate Question Responses with Random Satisfaction Scores
                    foreach (var question in questions.Take(5)) // Take first 5 questions to avoid too much test data
                    {
                        var questionResponse = new QuestionResponse
                        {
                            SurveyResponseId = surveyResponse.Id,
                            QuestionId = question.Id,
                            NumericResponse = random.Next(1, 6),    // Random satisfaction score 1-5
                            ResponseTime = DateTime.UtcNow
                        };

                        _db.QuestionResponses.Add(questionResponse);
                    }
                }

                // STEP 20.5: Save All Question Responses
                await _db.SaveChangesAsync();

                return Ok(new { 
                    message = "Test data seeded successfully", 
                    surveyResponsesCreated = products.Count,
                    questionResponsesCreated = products.Count * Math.Min(questions.Count, 5)
                });
            }
            catch (Exception ex)
            {
                // STEP 20.6: Test Data Seeding Error Handling
                Console.WriteLine($"Error seeding test data: {ex}");
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }
    }

    /// HELPER CLASS: Survey Creation Data Transfer Object
    /// Purpose: Defines the structure for creating new surveys via API
    /// Usage: Received in CreateSurvey endpoint for survey creation requests
    /// Validation: Title and Description are required for survey creation
    /// Security: Used in admin-only endpoints for survey management
    
    public class CreateSurveyDto
    {

        /// Survey Title - Primary identifier displayed to users
        
        public string Title { get; set; } = string.Empty;
        
        
        /// Survey Description - Detailed explanation of survey purpose
        /// Required: Yes, provides context to participants
        /// Example: "Help us understand your experience with our mobile products"
        
        public string Description { get; set; } = string.Empty;
    }
}
