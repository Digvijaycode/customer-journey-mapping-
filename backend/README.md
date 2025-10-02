# E-Shop Backend (.NET Core + MySQL)

This backend provides REST APIs for user registration, login authentication, product management, and reviews for the e-shopping website. It uses .NET Core and MySQL for data storage.

## Features
- User registration and login (with password validation)
- JWT authentication
- Product and review management
- MySQL database integration

## Setup
1. Update `appsettings.json` with your MySQL connection string.
2. Run database migrations.
3. Start the API server.

## Endpoints
- `/api/auth/register` - Register new user
- `/api/auth/login` - Login and get JWT
- `/api/products` - Get/add products
- `/api/reviews` - Get/add reviews

## To Do
- Add more endpoints as needed
- Integrate with frontend
