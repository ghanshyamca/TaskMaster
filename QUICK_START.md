# Quick Start Guide - TaskMaster

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start MongoDB
Make sure MongoDB is installed and running:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 3: Configure Environment
The `.env` file is already configured with default values. You can modify it if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskmaster
JWT_SECRET=taskmaster_secret_key_2026_change_in_production
```

### Step 4: Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

You should see:
```
MongoDB Connected: localhost
Server is running on port 5000 in development mode
```

### Step 5: Test the API
Open your browser or Postman and test the health endpoint:
```
http://localhost:5000/api/health
```

---

## 📋 Try These First API Calls

### 1. Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Save the token from the response!**

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. Create a Task (use your token)
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "My First Task",
    "description": "Testing the TaskMaster API",
    "dueDate": "2026-03-20",
    "priority": "high"
  }'
```

### 4. Get All Your Tasks
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Create a Team
```bash
curl -X POST http://localhost:5000/api/teams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "My Team",
    "description": "A test team"
  }'
```

---

## 🔧 Troubleshooting

### MongoDB Connection Error
**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution:**
1. Make sure MongoDB is installed
2. Start MongoDB service
3. Check if MongoDB is running on port 27017
4. Verify MONGODB_URI in `.env`

### Port Already in Use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
1. Change PORT in `.env` to a different number (e.g., 3000)
2. Or kill the process using port 5000:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -ti:5000 | xargs kill -9
   ```

### JWT Token Invalid
**Error:** `Not authorized to access this route`

**Solution:**
1. Make sure you're including the token in Authorization header
2. Token format: `Bearer YOUR_TOKEN`
3. Check if token has expired (7 days by default)
4. Login again to get a new token

---

## 📱 Using Postman

1. **Import the API**
   - Create a new collection in Postman
   - Set base URL: `http://localhost:5000/api`

2. **Set Up Environment**
   - Create variables:
     - `base_url`: http://localhost:5000/api
     - `token`: (leave empty, will be set after login)

3. **Authentication**
   - Register/Login and copy the token
   - In Collection settings → Authorization
   - Type: Bearer Token
   - Token: {{token}}

4. **Test Endpoints**
   - Import endpoints from API_DOCUMENTATION.md
   - Use {{base_url}} for all requests
   - Token will be automatically added

---

## 📊 Sample Workflow

1. **Register** → Get token
2. **Create a team** → Note team ID
3. **Invite members** → They accept invitation
4. **Create tasks** → Assign to team members
5. **Add comments** → Collaborate on tasks
6. **Upload attachments** → Share files
7. **Update task status** → Track progress

---

## 📚 Next Steps

- Read the full [README.md](README.md)
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for all endpoints
- Explore filtering and searching capabilities
- Try the team collaboration features
- Test file uploads

---

## 🆘 Need Help?

- Check the README for detailed documentation
- Review API_DOCUMENTATION.md for endpoint details
- Look at the code comments for implementation details
- Open an issue on GitHub

---

**Happy Task Managing! 🎯**
