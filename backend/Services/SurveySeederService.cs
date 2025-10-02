using EshopBackend.Data;
using EshopBackend.Models;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace EshopBackend.Services
{
    public class SurveySeederService
    {
        private readonly EshopDbContext _db;

        public SurveySeederService(EshopDbContext db)
        {
            _db = db;
        }

        public async Task SeedSmartphoneCameraSurveyAsync()
        {
            // Check if survey already exists
            if (await _db.Surveys.AnyAsync(s => s.Title.Contains("Smartphone Camera Experience")))
            {
                Console.WriteLine("Smartphone Camera Survey already exists, skipping seed.");
                return;
            }

            var survey = new Survey
            {
                Title = "Smartphone Camera Experience Survey",
                Description = "Comprehensive survey about smartphone camera purchasing journey and user experience",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _db.Surveys.Add(survey);
            await _db.SaveChangesAsync();

            var questions = new List<SurveyQuestion>();
            int order = 1;

            // AWARENESS SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How did you first learn about the product?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Social Media", "Friend or Family", "YouTube", "Online Advertisement", "In-Store Demo / Event", "Tech Blog / Review Website", "Other" }),
                    Category = "awareness",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What was your first impression of the product?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Negative"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Positive"} 
                    }),
                    Category = "awareness",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How important is a smartphone's camera to you?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Not Important"}, 
                        {"3", "Moderately Important"}, 
                        {"5", "Very Important"} 
                    }),
                    Category = "awareness",
                    Order = order++,
                    IsRequired = true
                }
            });

            // CONSIDERATION STAGE
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Which other smartphone brand did you consider?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Apple iPhone", "Samsung Galaxy", "Google Pixel", "OnePlus", "Xiaomi / Redmi", "Vivo / Oppo", "Other" }),
                    Category = "consideration",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Where did you research about smartphone cameras?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "YouTube Reviews", "Tech Blogs/Websites", "Social Media", "Friends/Family", "In-store Demo" }),
                    Category = "consideration",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Which camera features mattered most to you?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { 
                        "Megapixel Count",
                        "Night Photography",
                        "Portrait Mode (Bokeh)",
                        "Optical Zoom / Telephoto",
                        "Ultra-wide Lens",
                        "4K/8K Video Recording",
                        "Image Stabilization (OIS/EIS)",
                        "AI Photography Features",
                        "Selfie Camera Quality",
                        "Brand Reputation"
                    }),
                    Category = "consideration",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How satisfied are you with the camera performance of your current smartphone?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string>
                    {
                        {"1", "Very Dissatisfied"}, {"3", "Neutral"}, {"5", "Very Satisfied"}
                    }),
                    Category = "consideration",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What information was missing when evaluating the camera (e.g., RAW support, bitrates, HDR formats, sensor crop)?",
                    QuestionType = "text",
                    Category = "consideration",
                    SubCategory = "research",
                    Order = order++,
                    IsRequired = false
                }
            });

            // PURCHASE STAGE
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Where did you purchase the product?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] {
                        "Brand Website",
                        "Amazon / Flipkart",
                        "Electronics Store (Croma, BestBuy, etc.)",
                        "Department Store / Mall",
                        "Other Online Retailer",
                        "Other Physical Store"
                    }),
                    Category = "purchase",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What was your main decision factor for choosing the product?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] {
                        "Camera Quality",
                        "Price",
                        "Brand Reputation",
                        "Features (performance, battery, design)",
                        "Reviews / Recommendations",
                        "Availability",
                        "Promotion / Discount"
                    }),
                    Category = "purchase",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How satisfied are you with the purchase price?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "purchase",
                    Order = order++,
                    IsRequired = true
                }
            });

            // POST-PURCHASE STAGE
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How often do you use the smartphone camera?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] {
                        "Daily",
                        "Several times a week",
                        "Once a week",
                        "Few times a month",
                        "Rarely"
                    }),
                    Category = "post_purchase",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How satisfied are you with the camera performance?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "post_purchase",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Would you recommend this phone for its camera quality?",
                    QuestionType = "yes_no",
                    Category = "post_purchase",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How easy was it to compare storage/RAM variants and camera‑related bundles (gimbal, lens kit)?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 7,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Difficult"}, 
                        {"4", "Neutral"}, 
                        {"7", "Very Easy"} 
                    }),
                    Category = "purchase",
                    SubCategory = "CES",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What was the decisive trigger to purchase this camera phone over competitors?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Price", "Camera quality", "Brand loyalty", "Availability", "Reviews", "Recommendations", "Features" }),
                    Category = "purchase",
                    SubCategory = "decision",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Please elaborate on your purchase decision:",
                    QuestionType = "text",
                    Category = "purchase",
                    SubCategory = "decision",
                    Order = order++,
                    IsRequired = false
                }
            });

            // SUPPORT STAGE
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Have you contacted customer support for this smartphone?",
                    QuestionType = "yes_no",
                    Category = "support",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Reason for contacting support?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] {
                        "Camera Issue",
                        "Warranty Claim",
                        "Return/Refund",
                        "Software/App Issue",
                        "Other"
                    }),
                    Category = "support",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How quickly did customer support respond?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] {
                        "Same day",
                        "1–2 days",
                        "3–5 days",
                        "Over a week",
                        "Never responded"
                    }),
                    Category = "support",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Was your issue resolved?",
                    QuestionType = "yes_no",
                    Category = "support",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How satisfied are you with customer support?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "support",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Was it easy to locate Pro/Manual mode, RAW capture, log/flat video, and stabilization options?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 7,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Difficult"}, 
                        {"4", "Neutral"}, 
                        {"7", "Very Easy"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "onboarding_CES",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Which initial settings were confusing or required tutorials?",
                    QuestionType = "text",
                    Category = "post_purchase",
                    SubCategory = "onboarding",
                    Order = order++,
                    IsRequired = false
                }
            });

            // OVERALL EXPERIENCE
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Overall, how satisfied are you with the product?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "overall",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate photo quality indoors (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "photo_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate photo quality in low‑light (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "photo_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate photo quality for backlit HDR (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "photo_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate photo quality for moving subjects (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "photo_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate photo quality for macro shots (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "photo_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate video quality at 4K/60fps (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "video_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate stabilization while walking (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "video_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate night video quality (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "video_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate autofocus pulsing control (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "video_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate audio wind handling (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "video_quality",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate outdoor screen visibility when framing shots and reviewing images (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "usability",
                    Order = order++,
                    IsRequired = true
                }
            });

            // ADVANCED CAMERA FEATURES SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How often do you use night mode?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Never"}, 
                        {"3", "Sometimes"}, 
                        {"5", "Often"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "feature_usage",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How often do you use portrait mode?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Never"}, 
                        {"3", "Sometimes"}, 
                        {"5", "Often"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "feature_usage",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How often do you use 3×/5× optical zoom?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Never"}, 
                        {"3", "Sometimes"}, 
                        {"5", "Often"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "feature_usage",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How satisfied are you with color accuracy/skin tones out of camera compared to expectations?",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "color_accuracy",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Does the phone have any processing issues? (Select all that apply)",
                    QuestionType = "checkbox",
                    Options = JsonSerializer.Serialize(new[] { "Oversharpening", "Over noise reduction", "Underexposure", "Overexposure", "White balance shifts", "None of the above" }),
                    Category = "post_purchase",
                    SubCategory = "processing_issues",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Please provide examples of any processing issues:",
                    QuestionType = "text",
                    Category = "post_purchase",
                    SubCategory = "processing_issues",
                    Order = order++,
                    IsRequired = false
                }
            });

            // PERFORMANCE AND RELIABILITY SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Does the time to open camera from lock and capture first photo meet your needs?",
                    QuestionType = "yes_no",
                    Category = "post_purchase",
                    SubCategory = "performance",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate the ease of camera launch and first capture (1-7)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 7,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Difficult"}, 
                        {"4", "Neutral"}, 
                        {"7", "Very Easy"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "performance_CES",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate autofocus reliability with kids/pets and subject tracking accuracy (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "autofocus",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Have you experienced any crashes, overheating, or dropped frames in long 4K/8K recordings?",
                    QuestionType = "yes_no",
                    Category = "post_purchase",
                    SubCategory = "reliability",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Please provide details of any reliability issues:",
                    QuestionType = "text",
                    Category = "post_purchase",
                    SubCategory = "reliability",
                    Order = order++,
                    IsRequired = false
                }
            });

            // STORAGE, BATTERY, AND WORKFLOW SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate battery satisfaction while shooting an event for 2 hours with mixed photo/video (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Dissatisfied"}, 
                        {"3", "Neutral"}, 
                        {"5", "Very Satisfied"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "battery",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate ease of transferring RAW/video files to laptop/cloud (1-7)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 7,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Difficult"}, 
                        {"4", "Neutral"}, 
                        {"7", "Very Easy"} 
                    }),
                    Category = "post_purchase",
                    SubCategory = "workflow_CES",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate satisfaction with default gallery/editor tools (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "post_purchase",
                    SubCategory = "workflow_CSAT",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Do default codecs/formats work well with your editing apps?",
                    QuestionType = "yes_no",
                    Category = "post_purchase",
                    SubCategory = "compatibility",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Which editing apps do you use? (e.g., Premiere, DaVinci, CapCut) And which formats fail?",
                    QuestionType = "text",
                    Category = "post_purchase",
                    SubCategory = "compatibility",
                    Order = order++,
                    IsRequired = false
                }
            });

            // SUPPORT AND UPDATES SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Have you contacted support for camera issues?",
                    QuestionType = "yes_no",
                    Category = "support",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "If yes, how easy was it to resolve camera issues with support? (1-7)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 7,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Very Difficult"}, 
                        {"4", "Neutral"}, 
                        {"7", "Very Easy"} 
                    }),
                    Category = "support",
                    SubCategory = "CES",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate satisfaction with cadence and impact of camera quality OTA updates over the first 90 days (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "support",
                    SubCategory = "updates",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What unresolved camera issues should be prioritized in the next update?",
                    QuestionType = "text",
                    Category = "support",
                    SubCategory = "updates",
                    Order = order++,
                    IsRequired = false
                }
            });

            // VALUE PERCEPTION SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Considering price vs. camera performance, rate value for money (1-10)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 10,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"1", "Poor Value"}, 
                        {"5", "Fair Value"}, 
                        {"10", "Excellent Value"} 
                    }),
                    Category = "loyalty",
                    SubCategory = "value",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Which two camera features deliver the most value, and which are overrated?",
                    QuestionType = "text",
                    Category = "loyalty",
                    SubCategory = "value",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Would a paid 'Pro camera pack' (extra profiles, LUTs) be appealing?",
                    QuestionType = "yes_no",
                    Category = "loyalty",
                    SubCategory = "value",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What would you be willing to pay for a Pro camera pack?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "$0", "$5-10", "$11-25", "$26-50", "$50+" }),
                    Category = "loyalty",
                    SubCategory = "price_sensitivity",
                    Order = order++,
                    IsRequired = false
                }
            });

            // LOYALTY AND ADVOCACY SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "How likely are you to recommend this phone for camera quality to a friend/colleague? (0-10)",
                    QuestionType = "scale",
                    MinValue = 0,
                    MaxValue = 10,
                    ScaleLabels = JsonSerializer.Serialize(new Dictionary<string, string> 
                    { 
                        {"0", "Not at all likely"}, 
                        {"5", "Neutral"}, 
                        {"10", "Extremely likely"} 
                    }),
                    Category = "loyalty",
                    SubCategory = "NPS",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What one improvement would most increase your likelihood to recommend?",
                    QuestionType = "text",
                    Category = "loyalty",
                    SubCategory = "improvement",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Where do you most often share sample photos/videos?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Instagram", "YouTube", "WhatsApp", "Google Drive", "TikTok", "Facebook", "Other" }),
                    Category = "loyalty",
                    SubCategory = "sharing",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "Rate how well the results met your expectations when sharing (1-5)",
                    QuestionType = "scale",
                    MinValue = 1,
                    MaxValue = 5,
                    Category = "loyalty",
                    SubCategory = "sharing",
                    Order = order++,
                    IsRequired = true
                }
            });

            // DEMOGRAPHICS AND PERSONA FIT SECTION
            questions.AddRange(new[]
            {
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What is your primary use case for the camera?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Travel", "Vlogging", "Family/kids", "Social media", "Professional backup camera", "Low‑light events", "General photography" }),
                    Category = "demographics",
                    SubCategory = "use_case",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What is your experience level with photography/videography?",
                    QuestionType = "multiple_choice",
                    Options = JsonSerializer.Serialize(new[] { "Beginner", "Enthusiast", "Semi-professional", "Professional" }),
                    Category = "demographics",
                    SubCategory = "experience",
                    Order = order++,
                    IsRequired = true
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What editing workflow/apps do you typically use?",
                    QuestionType = "text",
                    Category = "demographics",
                    SubCategory = "workflow",
                    Order = order++,
                    IsRequired = false
                },
                new SurveyQuestion
                {
                    SurveyId = survey.Id,
                    Text = "What was your prior smartphone brand and reason for switching or staying?",
                    QuestionType = "text",
                    Category = "demographics",
                    SubCategory = "brand_history",
                    Order = order++,
                    IsRequired = true
                }
            });

            _db.SurveyQuestions.AddRange(questions);
            await _db.SaveChangesAsync();

            Console.WriteLine($"✅ Smartphone Camera Survey created with {questions.Count} questions!");
        }
    }
}
