# Vehicle Maintenance MVP - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

## Initial Setup

### 1. Database Setup

First, create the PostgreSQL database:

```bash
# Open PostgreSQL command line
psql -U postgres

# Create the database
CREATE DATABASE vehicle_maintenance;

# Exit psql
\q
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file and configure it
# Edit backend/.env with your database credentials
# The file should contain:
# - PostgreSQL connection details
# - JWT secret
# - Google OAuth credentials (optional for now)

# Run database migrations
npm run migrate

# Start the backend server
npm run dev
```

The backend server should now be running on http://localhost:5000

### 3. Frontend Setup

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file with:
# REACT_APP_API_URL=http://localhost:5000/api

# Start the frontend development server
npm start
```

The frontend should now be running on http://localhost:3000

## Testing the Application

### 1. Register a New User

1. Open http://localhost:3000 in your browser
2. Click "Sign up" or navigate to http://localhost:3000/register
3. Fill in the registration form:
   - Full Name: Test User
   - Email: test@example.com
   - Role: Vehicle Owner
   - Password: test123
   - Confirm Password: test123
4. Click "Sign up"

You should be automatically logged in and redirected to the dashboard.

### 2. Add a Vehicle

1. From the dashboard, click "+ Add Vehicle" or navigate to Vehicles → Add Vehicle
2. Fill in the vehicle form:
   - Registration Number: ABC-123
   - Make: Toyota
   - Model: Camry
   - Year: 2020
   - Mileage: 50000
   - Fuel Type: Gasoline
3. Click "Add Vehicle"

### 3. Log a Maintenance Event

1. Navigate to Maintenance → Log Maintenance
2. Select the vehicle you just created
3. Fill in the maintenance details:
   - Event Type: Service
   - Status: Completed
   - Date: Today's date
   - Mileage: 50000
   - Symptoms: "Regular oil change"
   - DTC Codes: Leave empty (or add test codes like P0300)
   - Labor Hours: 1
   - Labor Cost: 50
   - Parts Cost: 30
4. Click "Log Maintenance Event"

### 4. Test Role-Based Access

To test admin features:

1. Create an admin user by directly updating the database:
```sql
psql -U postgres -d vehicle_maintenance
UPDATE users SET role = 'admin' WHERE email = 'test@example.com';
\q
```

2. Refresh the browser and log out/log in
3. You should now see the "Users" menu item
4. Navigate to Users to test user management

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=vehicle_maintenance
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check your database credentials in backend/.env
- Verify the database exists: `psql -U postgres -l`

### Migration Issues
- Drop and recreate the database if needed:
```bash
psql -U postgres
DROP DATABASE vehicle_maintenance;
CREATE DATABASE vehicle_maintenance;
\q
cd backend
npm run migrate
```

### Port Already in Use
- Backend: Change PORT in backend/.env
- Frontend: The app will prompt to use a different port (e.g., 3001)

### Google OAuth Not Working
- Google OAuth is optional for the MVP
- You can use email/password authentication without configuring Google OAuth
- To enable it, you'll need to:
  1. Create a project in Google Cloud Console
  2. Enable Google+ API
  3. Create OAuth 2.0 credentials
  4. Add the credentials to backend/.env

## API Documentation

The API runs on http://localhost:5000/api

### Health Check
```
GET /api/health
```

### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login
GET  /api/auth/me - Get current user
GET  /api/auth/google - Google OAuth
```

### Vehicles
```
GET    /api/vehicles - List all vehicles
POST   /api/vehicles - Create vehicle
GET    /api/vehicles/:id - Get vehicle details
PUT    /api/vehicles/:id - Update vehicle
DELETE /api/vehicles/:id - Delete vehicle
```

### Maintenance
```
GET  /api/maintenance - List all maintenance events
POST /api/maintenance - Create maintenance event
GET  /api/maintenance/:id - Get event details
PUT  /api/maintenance/:id - Update event
GET  /api/maintenance/vehicle/:vehicleId - Get events for vehicle
```

### Users (Admin only)
```
GET /api/users - List all users
PUT /api/users/:id - Update user role
```

## Next Steps

After completing the setup:
1. Test all CRUD operations
2. Test different user roles
3. Verify cost calculations
4. Test the responsive design on different screen sizes
5. Add more test data to populate the dashboard

## Production Deployment Notes

For production deployment, remember to:
- Set NODE_ENV=production
- Use strong JWT secrets
- Configure proper CORS settings
- Set up SSL/HTTPS
- Use environment-specific database
- Configure proper error logging
- Set up automated backups

