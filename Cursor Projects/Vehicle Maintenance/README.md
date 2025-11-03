# Vehicle Maintenance Management System

A web-based platform for managing vehicle maintenance, repairs, and fleet operations.

## Features

- Vehicle management (CRUD operations)
- Maintenance event logging with DTC code entry
- User authentication (JWT + Google OAuth)
- Role-based access control (Owner, Mechanic, Fleet Manager, Admin)
- Cost tracking and reporting
- Dashboard with statistics

## Tech Stack

- **Backend**: Node.js, Express, PostgreSQL, Sequelize
- **Frontend**: React, Tailwind CSS, React Router
- **Authentication**: JWT, Passport.js, Google OAuth 2.0

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Google OAuth credentials (for OAuth login)

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

4. Configure environment variables:
   - Copy `backend/.env.example` to `backend/.env`
   - Update database credentials and secrets

5. Create the database:
   ```bash
   createdb vehicle_maintenance
   ```

6. Run database migrations:
   ```bash
   cd backend
   npm run migrate
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm start
   ```

3. Open http://localhost:3000 in your browser

## Default User Roles

- **Owner**: View own vehicles and maintenance history
- **Mechanic**: Create and manage maintenance events
- **Fleet Manager**: View all vehicles and analytics
- **Admin**: Full access including user management

## API Documentation

API runs on http://localhost:5000

### Authentication Endpoints
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login with email/password
- POST `/api/auth/google` - Google OAuth login
- GET `/api/auth/me` - Get current user

### Vehicle Endpoints
- GET `/api/vehicles` - List vehicles
- POST `/api/vehicles` - Create vehicle
- GET `/api/vehicles/:id` - Get vehicle details
- PUT `/api/vehicles/:id` - Update vehicle
- DELETE `/api/vehicles/:id` - Delete vehicle

### Maintenance Endpoints
- GET `/api/maintenance` - List maintenance events
- POST `/api/maintenance` - Create event
- GET `/api/maintenance/:id` - Get event details
- PUT `/api/maintenance/:id` - Update event
- GET `/api/maintenance/vehicle/:vehicleId` - Get vehicle events

## License

ISC
