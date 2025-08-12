# E-commerce CRM API Guide

## Server Status: ✅ WORKING

Your backend API is now fully functional! All tests passed successfully.

## Quick Start

### Starting the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start

# Run with comprehensive testing
node test-complete.js
```

### Server Information
- **Port**: 5000 (configurable via .env)
- **Base URL**: http://localhost:5000/api
- **Database**: MongoDB Atlas (connected successfully)

## API Endpoints

### Authentication Routes (`/api/auth`)

#### 1. User Signup
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com", 
  "password": "password123",
  "role": "admin" // Optional: admin, marketing, support, viewer
}
```

#### 2. User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### 3. Get Current User
```http
GET /api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Management Routes (`/api/users`) 🔒 Admin Only

#### 1. Create User (Admin)
```http
POST /api/users
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Marketing User",
  "email": "marketing@example.com",
  "password": "password123",
  "role": "marketing"
}
```

#### 2. Get All Users
```http
GET /api/users?page=1&limit=10&role=admin&search=john
Authorization: Bearer YOUR_JWT_TOKEN
```

#### 3. Get User by ID
```http
GET /api/users/USER_ID
Authorization: Bearer YOUR_JWT_TOKEN
```

#### 4. Update User
```http
PUT /api/users/USER_ID
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Updated Name",
  "role": "support"
}
```

### Campaign Routes (`/api/campaigns`) 🔒 Admin/Marketing

#### 1. Create Campaign
```http
POST /api/campaigns
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Summer Sale Campaign",
  "description": "Get 20% off on all electronics!",
  "type": "email",
  "status": "draft",
  "budget": 5000,
  "targetAudience": {
    "segments": ["premium", "regular"],
    "demographics": {
      "minAge": 18,
      "maxAge": 65,
      "gender": "all",
      "location": ["north", "west"]
    },
    "totalSize": 150
  },
  "content": {
    "subject": "Summer Sale - 20% Off!",
    "message": "Don't miss our biggest sale!",
    "callToAction": {
      "text": "Shop Now",
      "link": "https://example.com/sale"
    }
  },
  "schedule": {
    "startDate": "2025-07-20T00:00:00.000Z",
    "endDate": "2025-08-20T00:00:00.000Z",
    "timezone": "UTC"
  }
}
```

#### 2. Get All Campaigns
```http
GET /api/campaigns
Authorization: Bearer YOUR_JWT_TOKEN
```

#### 3. Get Campaign by ID
```http
GET /api/campaigns/CAMPAIGN_ID
Authorization: Bearer YOUR_JWT_TOKEN
```

#### 4. Update Campaign
```http
PUT /api/campaigns/CAMPAIGN_ID
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "status": "active",
  "budget": 6000
}
```

## Authentication

All protected routes require JWT token in header:
```http
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### Role-Based Access:
- **Admin**: Full access to all endpoints
- **Marketing**: Can manage campaigns, view users
- **Support**: Can view customers, orders
- **Viewer**: Read-only access

## Error Handling

All API responses follow this format:

### Success Response:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ }
}
```

### Error Response:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ /* validation errors if any */ ]
}
```

## Common Issues & Solutions

### 1. "User not appearing in MongoDB/webpage"

**Fixed!** The issue was:
- ✅ Added proper error handling and logging
- ✅ Fixed user creation routes
- ✅ Added comprehensive validation
- ✅ Improved database connection handling

### 2. Database Connection Issues
```bash
# Check MongoDB connection string in .env file
MONGODB_URI=mongodb+srv://username:password@cluster...

# Test database connection
node test-db.js
```

### 3. Authentication Errors
```bash
# Ensure JWT_SECRET is set in .env
JWT_SECRET=your-super-secret-jwt-key-here

# Check token format in requests
Authorization: Bearer YOUR_TOKEN_HERE
```

## Testing Your API

### Option 1: Use our automated test script
```bash
node test-complete.js
```

### Option 2: Use Postman or similar tools
1. Import the API endpoints from this guide
2. Start with user signup to get an auth token
3. Use the token for protected routes

### Option 3: Test with frontend
Your API is now ready for frontend integration at:
- http://localhost:5000/api

## Database Status

✅ **Connected**: MongoDB Atlas
✅ **Collections**: Users, Campaigns, Customers, Orders, Tickets
✅ **Test Data**: Available (run test-db.js to populate)

## Next Steps

1. **Frontend Integration**: Your backend is ready!
2. **Security**: Tokens expire in 7 days
3. **Monitoring**: Check server logs for debugging
4. **Scaling**: Add rate limiting for production

## Support

If you encounter any issues:
1. Check the server console for error logs
2. Verify your .env file configuration
3. Run the automated tests to diagnose problems
4. Check MongoDB Atlas connection

---

**Status**: ✅ All systems operational
**Last Updated**: 2025-07-20
**Version**: 1.0.0
