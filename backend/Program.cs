using EshopBackend.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(builder =>
    {
        builder.WithOrigins("http://localhost:5173", "http://localhost:5174")
               .AllowAnyHeader()
               .AllowAnyMethod();
    });
});

// DB
builder.Services.AddDbContext<EshopDbContext>(options =>
    options.UseMySql(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        new MySqlServerVersion(new Version(8, 0, 34))
    )
);

// Controllers
builder.Services.AddControllers();

// Add logging
builder.Services.AddLogging(logging =>
{
    logging.ClearProviders();
    logging.AddConsole();
    logging.SetMinimumLevel(LogLevel.Debug);
});

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Eshop API", Version = "v1" });
    // JWT support in Swagger
    var securityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "Enter Bearer {token}",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Reference = new OpenApiReference
        {
            Id = JwtBearerDefaults.AuthenticationScheme,
            Type = ReferenceType.SecurityScheme
        }
    };
    c.AddSecurityDefinition(securityScheme.Reference.Id, securityScheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { securityScheme, Array.Empty<string>() }
    });
});

// Auth (JWT)
var jwtKey = builder.Configuration["Jwt:Key"]!;
var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = key
        };
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine("Authentication failed: " + context.Exception.Message);
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                Console.WriteLine("Token validated successfully");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Add Survey Seeder Service
builder.Services.AddScoped<EshopBackend.Services.SurveySeederService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<EshopDbContext>();
    try
    {
        // Ensure database exists and apply migrations
        db.Database.EnsureCreated();
        Console.WriteLine("✅ Database created/verified successfully!");

        // Check if we need to seed users
        if (!db.Users.Any())
        {
            Console.WriteLine("Seeding default users...");
            db.Users.AddRange(
                new EshopBackend.Models.User
                {
                    Name = "Admin",
                    Email = "admin@eshop.com",
                    PasswordHash = "adminpass",
                    Role = "admin"
                },
                new EshopBackend.Models.User
                {
                    Name = "Test User",
                    Email = "user@eshop.com",
                    PasswordHash = "userpass",
                    Role = "user"
                }
            );
            db.SaveChanges();
            Console.WriteLine("✅ Default users seeded successfully!");
        }

        // Check if we need to seed products
        if (!db.Products.Any())
        {
            Console.WriteLine("Seeding sample products...");
            db.Products.AddRange(
                // Samsung Products
                new EshopBackend.Models.Product
                {
                    Name = "Galaxy S24 Ultra",
                    Brand = "Samsung",
                    Model = "SM-S928",
                    CameraMegapixels = 108,
                    Description = "The most advanced Galaxy smartphone with AI-powered features and S Pen.",
                    ImageUrl = "https://images.samsung.com/is/image/samsung/p6pim/us/sm-s928ulbaxaa/gallery/us-galaxy-s24-ultra-s928-sm-s928ulbaxaa-539573956"
                },
                new EshopBackend.Models.Product
                {
                    Name = "Galaxy Watch 6",
                    Brand = "Samsung",
                    Model = "SM-R930",
                    CameraMegapixels = 5,
                    Description = "Advanced smartwatch with health monitoring and fitness tracking.",
                    ImageUrl = "https://images.samsung.com/is/image/samsung/p6pim/us/sm-r930nzeaxar/gallery/us-galaxy-watch6-r930-sm-r930nzeaxar-537308635"
                },
                new EshopBackend.Models.Product
                {
                    Name = "Galaxy Buds2 Pro",
                    Brand = "Samsung",
                    Model = "SM-R510",
                    CameraMegapixels = 0,
                    Description = "Premium wireless earbuds with active noise cancellation.",
                    ImageUrl = "https://images.samsung.com/is/image/samsung/p6pim/us/sm-r510nzaaxar/gallery/us-galaxy-buds2-pro-r510-sm-r510nzaaxar-532341678"
                },
                // Apple Products
                new EshopBackend.Models.Product
                {
                    Name = "iPhone 15 Pro Max",
                    Brand = "Apple",
                    Model = "A3108",
                    CameraMegapixels = 48,
                    Description = "The ultimate iPhone with titanium design and advanced camera system.",
                    ImageUrl = "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium"
                },
                new EshopBackend.Models.Product
                {
                    Name = "Apple Watch Series 9",
                    Brand = "Apple",
                    Model = "A2986",
                    CameraMegapixels = 12,
                    Description = "The most advanced Apple Watch with double tap gesture and S9 chip.",
                    ImageUrl = "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/watch-s9-gps-aluminum-pink-sport-band-pink"
                },
                new EshopBackend.Models.Product
                {
                    Name = "AirPods Pro 2nd Gen",
                    Brand = "Apple",
                    Model = "A2931",
                    CameraMegapixels = 0,
                    Description = "Premium wireless earbuds with adaptive transparency and spatial audio.",
                    ImageUrl = "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/airpods-pro-2nd-gen-hero"
                },
                // Google Products
                new EshopBackend.Models.Product
                {
                    Name = "Pixel 8 Pro",
                    Brand = "Google",
                    Model = "GP8P",
                    CameraMegapixels = 50,
                    Description = "Google's flagship smartphone with advanced AI photography features.",
                    ImageUrl = "https://lh3.googleusercontent.com/pixel-8-pro"
                },
                new EshopBackend.Models.Product
                {
                    Name = "Pixel Watch 2",
                    Brand = "Google",
                    Model = "GPW2",
                    CameraMegapixels = 8,
                    Description = "Advanced Wear OS smartwatch with health and fitness tracking.",
                    ImageUrl = "https://lh3.googleusercontent.com/pixel-watch-2"
                }
            );
            db.SaveChanges();
            Console.WriteLine("✅ Sample products seeded successfully!");
        }

        // Seed smartphone camera survey
        var surveySeeder = scope.ServiceProvider.GetRequiredService<EshopBackend.Services.SurveySeederService>();
        await surveySeeder.SeedSmartphoneCameraSurveyAsync();
    }
    catch (Exception ex)
    {
        Console.WriteLine($"❌ Database setup failed: {ex.Message}");
        Console.WriteLine($"Stack trace: {ex.StackTrace}");
    }
}


// Dev Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();

// Add UseCors before Authentication/Authorization
app.UseCors();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
