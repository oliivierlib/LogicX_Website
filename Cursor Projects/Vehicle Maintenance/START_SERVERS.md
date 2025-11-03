# Starting the Vehicle Maintenance Application

## ✅ Setup Complete!

The application code is fully implemented and ready to run. Both backend and frontend dependencies are installed, the database is created, and migrations have run successfully.

## 🚀 How to Start the Application

You need to run TWO separate terminal windows:

### Terminal 1: Backend Server

```bash
cd "C:\Users\User\Cursor Projects\Vehicle Maintenance\backend"
npm run dev
```

You should see:
```
✓ Database connected successfully
✓ Server running on http://localhost:5000
✓ Environment: development
```

### Terminal 2: Frontend Server  

Open a **NEW terminal window** and run:

```bash
cd "C:\Users\User\Cursor Projects\Vehicle Maintenance\frontend"
npm start
```

The browser should automatically open to http://localhost:3000

If it doesn't open automatically, manually navigate to: **http://localhost:3000**

## 🧪 Testing the Application

### 1. Register a New User

1. Go to http://localhost:3000
2. Click "Sign up"
3. Fill in the form:
   - Name: Test User
   - Email: test@example.com
   - Role: Vehicle Owner (or any role you prefer)
   - Password: test123
   - Confirm Password: test123
4. Click "Sign up"

You'll be automatically logged in!

### 2. Add Your First Vehicle

1. From the dashboard, click "+ Add Vehicle"
2. Fill in vehicle details:
   - Registration Number: ABC-123
   - Make: Toyota
   - Model: Camry
   - Year: 2020
   - Mileage: 50000
   - Fuel Type: Gasoline
3. Click "Add Vehicle"

### 3. Log a Maintenance Event

1. Click "Maintenance" in the navigation
2. Click "+ Log Maintenance"
3. Select your vehicle
4. Fill in maintenance details:
   - Event Type: Service
   - Status: Completed
   - Date: Today's date
   - Mileage: 50000
   - Symptoms: "Regular oil change"
   - DTC Codes: (optional, try: P0300, P0171)
   - Labor Hours: 1
   - Labor Cost: 50
   - Parts Cost: 30
5. Click "Log Maintenance Event"

### 4. View Dashboard Statistics

Go back to the Dashboard to see your stats updated with the new vehicle and maintenance event!

### 5. Test Different User Roles

To test admin features, make yourself an admin:

```bash
# Open a new terminal
$env:PGPASSWORD="patrick"; psql -U postgres -d vehicle_maintenance

# In the PostgreSQL prompt:
UPDATE users SET role = 'admin' WHERE email = 'test@example.com';
\q
```

Then refresh your browser and click "Users" in the navigation to manage user roles.

## 🎯 What's Been Implemented

✅ **Authentication System**
- Email/password registration & login
- Google OAuth integration (ready to configure)
- JWT token authentication
- Role-based access control

✅ **Vehicle Management**
- Add, edit, view, delete vehicles
- VIN support (optional)
- Owner assignment
- Mileage tracking

✅ **Maintenance Event Logging**
- Multiple event types (Service, Repair, Diagnostic, Inspection)
- Status workflow (Open → In Progress → Completed)
- Manual DTC code entry
- Symptom and diagnosis tracking
- Cost breakdown (Labor + Parts)

✅ **Dashboard**
- Role-based statistics
- Recent vehicles and events
- Quick actions
- Cost summaries

✅ **User Management** (Admin only)
- View all users
- Edit user roles
- Role descriptions

✅ **Responsive Design**
- Works on desktop, tablet, and mobile
- Clean, modern UI with Tailwind CSS
- Intuitive navigation

## 📊 API Endpoints

Backend API: http://localhost:5000/api

- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user
- `GET /api/vehicles` - List vehicles
- `POST /api/vehicles` - Create vehicle
- `GET /api/maintenance` - List events
- `POST /api/maintenance` - Create event
- `GET /api/users` - List users (admin)

## 🔧 Troubleshooting

### Backend won't start
- Check that PostgreSQL is running
- Verify `.env` file exists in backend folder
- Password in `.env` matches your PostgreSQL password

### Frontend won't start
- Make sure backend is running first
- Check that `.env` file exists in frontend folder
- Try deleting `node_modules` and running `npm install` again

### Can't log in
- Make sure backend server shows "Database connected"
- Check browser console for errors (F12)
- Verify you're using the correct email/password

### Database errors
- Migrations already ran successfully
- If you need to reset: Drop database and recreate:
  ```bash
  $env:PGPASSWORD="patrick"; psql -U postgres -c "DROP DATABASE vehicle_maintenance;"
  $env:PGPASSWORD="patrick"; psql -U postgres -c "CREATE DATABASE vehicle_maintenance;"
  cd backend
  npm run migrate
  ```

## 📝 Database Configuration

Current settings (in `backend/.env`):
- Host: localhost
- Port: 5432
- Database: vehicle_maintenance
- User: postgres
- Password: patrick

## 🎉 You're All Set!

The MVP is complete with all core features. Just start both servers in separate terminals and begin testing!

For more details, see `README.md` and `SETUP.md`

