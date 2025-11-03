# 🔧 Authentication Troubleshooting Guide

**Issue**: Login keeps returning 401 Unauthorized and redirecting back to login page

---

## 🔍 Step-by-Step Debugging

### Step 1: Check Backend Terminal Logs

**Look at your backend terminal** (where you ran `npm run dev` in the `backend` folder).

When you try to log in, you should see one of these messages:

**If Registration Failed:**
```
Register error: [some error message]
```

**If Login Failed:**
```
Login error: [some error message]
```

**What to do:**
1. Try to register or login
2. Immediately check the backend terminal
3. Copy any error messages you see
4. Share them so I can help fix the specific issue

---

### Step 2: Check if Users Exist in Database

Open a new terminal and connect to PostgreSQL:

```bash
# Connect to database
psql -U postgres -d vehicle_maintenance

# List all users in the database
SELECT id, name, email, role, created_at FROM users;

# Check specific user
SELECT * FROM users WHERE email = 'demo@test.com';

# Exit
\q
```

**What you should see:**
- If registration worked: You'll see users listed
- If no users: The table is empty, registration failed

---

### Step 3: Check Database Tables

In the same PostgreSQL connection:

```bash
# Connect
psql -U postgres -d vehicle_maintenance

# List all tables
\dt

# Describe users table structure
\d users

# Exit
\q
```

**What you should see:**
```
Table "public.users"
     Column      |           Type           
-----------------+--------------------------
 id              | integer                  
 email           | character varying(255)   
 password_hash   | character varying(255)   
 name            | character varying(255)   
 role            | character varying(50)    
 created_at      | timestamp with time zone 
 updated_at      | timestamp with time zone
```

---

### Step 4: Test Backend API Directly

Open a **new terminal** and test the backend directly using `curl`:

#### Test Registration:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Direct Test User\",\"email\":\"direct@test.com\",\"password\":\"test123\",\"role\":\"owner\"}"
```

**Expected Response (Success):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "direct@test.com",
    "name": "Direct Test User",
    "role": "owner"
  }
}
```

**If you see this error:**
```json
{"message": "Email already registered"}
```
Good! The user exists. Try logging in with that email.

**If you see this error:**
```json
{"message": "Server error", "error": "..."}
```
This is the problem! Copy the full error message.

#### Test Login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"direct@test.com\",\"password\":\"test123\"}"
```

**Expected Response (Success):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "direct@test.com",
    "name": "Direct Test User",
    "role": "owner"
  }
}
```

**If you see:**
```json
{"message": "Invalid credentials"}
```
Either the user doesn't exist or the password is wrong.

---

### Step 5: Check Environment Variables

Check if `.env` file exists in `backend` folder:

```bash
cd backend
cat .env
```

**Required variables:**
```
DB_NAME=vehicle_maintenance
DB_USER=postgres
DB_PASSWORD=patrick
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
PORT=5000
```

**Missing JWT_SECRET?** That could cause auth to fail!

---

### Step 6: Reset Database (Last Resort)

If nothing works, reset the database:

```bash
# Stop the backend server (Ctrl+C)

cd backend

# Drop and recreate database
psql -U postgres -c "DROP DATABASE IF EXISTS vehicle_maintenance;"
psql -U postgres -c "CREATE DATABASE vehicle_maintenance;"

# Run migrations again
npx sequelize-cli db:migrate

# Restart backend
npm run dev
```

Then try registering a new account.

---

## 🐛 Common Issues & Solutions

### Issue 1: "bcrypt" or "bcryptjs" Error
**Symptom:** Backend shows error about bcrypt
**Solution:**
```bash
cd backend
npm install bcryptjs
npm run dev
```

### Issue 2: Database Connection Failed
**Symptom:** Backend shows "Unable to connect to database"
**Solution:**
1. Check PostgreSQL is running
2. Check DB_PASSWORD in `.env` matches your postgres password
3. Try: `psql -U postgres -d vehicle_maintenance` to test connection

### Issue 3: JWT_SECRET Missing
**Symptom:** Token generation fails
**Solution:**
Add to `backend/.env`:
```
JWT_SECRET=my-super-secret-jwt-key-change-this-in-production
```

### Issue 4: Password Hash Not Saving
**Symptom:** User created but login fails
**Solution:**
Check `users` table:
```sql
SELECT email, password_hash FROM users;
```
If `password_hash` is NULL or empty, there's a backend issue.

---

## 📝 What Information I Need

To help you debug, please provide:

1. **Backend Terminal Output** when you try to login:
   ```
   [Copy any error messages from backend terminal]
   ```

2. **Database User List:**
   ```bash
   psql -U postgres -d vehicle_maintenance -c "SELECT id, name, email FROM users;"
   ```

3. **Direct API Test Result:**
   ```bash
   # Try this and copy the response:
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d "{\"name\":\"Test\",\"email\":\"test999@test.com\",\"password\":\"test123\",\"role\":\"owner\"}"
   ```

4. **.env File Contents** (backend folder):
   ```bash
   cat backend/.env
   ```

---

## ✅ Quick Test Commands

### Create a test user directly in database:
```sql
psql -U postgres -d vehicle_maintenance

INSERT INTO users (email, password_hash, name, role, created_at, updated_at) 
VALUES (
  'dbtest@test.com',
  '$2a$10$YourHashedPasswordHere',  -- We'll generate this
  'DB Test User',
  'owner',
  NOW(),
  NOW()
);
```

**Better way** - Use Node.js to hash password:
```bash
cd backend
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('test123', 10).then(hash => console.log(hash));"
```
Copy the output and use it in the INSERT query above.

---

## 🎯 Most Likely Issues (In Order):

1. **Users aren't being created** - Check database
2. **Password hash is NULL** - Backend error during registration
3. **bcrypt comparison failing** - Password format issue
4. **JWT_SECRET missing** - Token generation fails
5. **Database connection issue** - Tables not accessible

---

**Please run Steps 1-4 above and let me know what you find!**

I need to see:
- ✅ What errors appear in backend terminal
- ✅ Output of the direct curl test
- ✅ List of users in database

