# Quick Start Guide

## ⚠️ IMPORTANT: Database Configuration Required

Before running the application, you need to configure your PostgreSQL credentials.

### Step 1: Configure Database Connection

1. Create a file named `.env` in the `backend` folder
2. Copy the contents from `backend/.env.example`
3. Update the `DB_PASSWORD` with your actual PostgreSQL password

Example `backend/.env`:
```
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=vehicle_maintenance
DB_USER=postgres
DB_PASSWORD=YOUR_ACTUAL_POSTGRES_PASSWORD  # <- Change this!

JWT_SECRET=your_super_secret_jwt_key_change_in_production_12345
JWT_EXPIRE=7d

GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

FRONTEND_URL=http://localhost:3000
```

### Step 2: Create the Database

Open a command prompt and run:

```bash
# For Windows with PostgreSQL installed
psql -U postgres

# Then in the PostgreSQL prompt, create the database:
CREATE DATABASE vehicle_maintenance;

# Exit PostgreSQL
\q
```

**Note:** If you're prompted for a password, use the same password you put in the `.env` file.

### Step 3: Run Database Migrations

```bash
cd backend
npm run migrate
```

You should see output like:
```
Sequelize CLI [Node: X.X.X, CLI: X.X.X, ORM: X.X.X]
== 20240101000001-create-users: migrating =======
== 20240101000001-create-users: migrated
== 20240101000002-create-vehicles: migrating =======
== 20240101000002-create-vehicles: migrated
== 20240101000003-create-maintenance-events: migrating =======
== 20240101000003-create-maintenance-events: migrated
```

### Step 4: Start the Backend Server

```bash
npm run dev
```

You should see:
```
✓ Database connected successfully
✓ Server running on http://localhost:5000
✓ Environment: development
```

### Step 5: Install and Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` file with:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Then start the frontend:
```bash
npm start
```

The browser should automatically open to http://localhost:3000

### Step 6: Test the Application

1. Go to http://localhost:3000
2. Click "Sign up" to create your first account
3. Fill in the registration form and submit
4. You'll be automatically logged in to the dashboard

## Troubleshooting

### "password authentication failed for user postgres"
- Make sure you updated the `DB_PASSWORD` in `backend/.env`
- The password should match your PostgreSQL installation password

### "database vehicle_maintenance does not exist"
- Run the database creation command from Step 2

### "Cannot find module..."
- Make sure you ran `npm install` in both backend and frontend folders

### Port already in use
- Backend: Change `PORT` in `backend/.env`
- Frontend: When prompted, press 'Y' to use an alternative port

## What's Included in the MVP

✅ User Authentication (Email/Password + Google OAuth ready)
✅ Vehicle Management (CRUD operations)
✅ Maintenance Event Logging
✅ Manual DTC Code Entry
✅ Cost Tracking (Labor + Parts)
✅ Role-Based Access Control (Owner, Mechanic, Fleet Manager, Admin)
✅ Dashboard with Statistics
✅ Responsive Design

## Default User Roles

- **Owner**: Can manage their own vehicles
- **Mechanic**: Can create and manage maintenance events  
- **Fleet Manager**: Can view all vehicles and analytics
- **Admin**: Full system access including user management

To make yourself an admin after registration, connect to PostgreSQL and run:
```sql
psql -U postgres -d vehicle_maintenance
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
\q
```

## Need Help?

Check the full documentation in `SETUP.md` or `README.md`

