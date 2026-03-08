# TaskMaster - Task Tracking and Management System

A comprehensive backend system for task tracking and management that facilitates collaboration and organization within teams or projects. Built with Node.js, Express.js, and MongoDB.

## 🚀 Features

### User Management
- ✅ Secure user registration and authentication with JWT
- ✅ Password hashing with bcryptjs
- ✅ User profile management
- ✅ User search functionality

### Task Management
- ✅ Create, read, update, and delete tasks
- ✅ Task assignment to team members
- ✅ Task status tracking (open, in-progress, completed, archived)
- ✅ Priority levels (low, medium, high, urgent)
- ✅ Due date management
- ✅ Task filtering, sorting, and searching
- ✅ Tag support for better organization
- ✅ File attachments (images, documents, PDFs)

### Team Collaboration
- ✅ Create and manage teams/projects
- ✅ Invite team members via email
- ✅ Role-based access control (owner, admin, member)
- ✅ Team member management
- ✅ Leave or remove members from teams

### Comments and Discussion
- ✅ Add comments to tasks
- ✅ Nested comments (replies)
- ✅ Edit and delete comments
- ✅ Real-time collaboration through comments

## 📋 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **File Upload**: Multer
- **Environment Variables**: dotenv

## 🛠️ Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd TaskMaster
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configurations:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/taskmaster
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   MAX_FILE_SIZE=5242880
   UPLOAD_PATH=./uploads
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # On Windows (if installed as service)
   net start MongoDB
   
   # On Mac/Linux
   sudo systemctl start mongod
   ```

5. **Run the application**
   
   **Development mode with hot reload:**
   ```bash
   npm run dev
   ```
   
   **Production mode:**
   ```bash
   npm start
   ```

6. **Verify installation**
   
   Open your browser or API client and navigate to:
   ```
   http://localhost:5000/api/health
   ```
   
   You should see:
   ```json
   {
     "status": "OK",
     "message": "TaskMaster API is running"
   }
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All endpoints except registration and login require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

### 🔐 Auth Endpoints

#### Register a new user
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get current user
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

---

### 👤 User Endpoints

#### Get user profile
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update user profile
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "bio": "Software developer",
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

#### Search users
```http
GET /api/users/search?q=john
Authorization: Bearer <token>
```

---

### ✅ Task Endpoints

#### Create a task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement user authentication",
  "description": "Add JWT-based authentication to the API",
  "dueDate": "2026-03-15",
  "priority": "high",
  "assignedTo": "user_id",
  "team": "team_id",
  "tags": ["authentication", "security"]
}
```

#### Get all tasks (with filters)
```http
GET /api/tasks?status=open&priority=high&search=authentication&page=1&limit=10
Authorization: Bearer <token>
```

**Query Parameters:**
- `status`: Filter by status (open, in-progress, completed, archived)
- `priority`: Filter by priority (low, medium, high, urgent)
- `assignedTo`: Filter by assigned user ID
- `team`: Filter by team ID
- `search`: Text search in title and description
- `sortBy`: Sort field (default: createdAt)
- `order`: Sort order (asc/desc, default: desc)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

#### Get single task
```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

#### Update task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "status": "in-progress",
  "priority": "urgent"
}
```

#### Delete task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

#### Upload attachment to task
```http
POST /api/tasks/:id/attachments
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file_to_upload>
```

**Supported file types:** JPEG, PNG, GIF, PDF, DOC, DOCX, TXT, XLS, XLSX  
**Max file size:** 5MB (configurable in .env)

---

### 👥 Team Endpoints

#### Create a team
```http
POST /api/teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Development Team",
  "description": "Main development team for the project"
}
```

#### Get all teams
```http
GET /api/teams
Authorization: Bearer <token>
```

#### Get single team
```http
GET /api/teams/:id
Authorization: Bearer <token>
```

#### Update team
```http
PUT /api/teams/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Team Name",
  "description": "Updated description"
}
```

#### Delete team
```http
DELETE /api/teams/:id
Authorization: Bearer <token>
```

#### Invite user to team
```http
POST /api/teams/:id/invite
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newmember@example.com"
}
```

#### Accept team invitation
```http
POST /api/teams/:id/accept-invitation
Authorization: Bearer <token>
```

#### Remove member from team
```http
DELETE /api/teams/:id/members/:userId
Authorization: Bearer <token>
```

#### Leave team
```http
POST /api/teams/:id/leave
Authorization: Bearer <token>
```

---

### 💬 Comment Endpoints

#### Add comment to task
```http
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "This is a comment on the task",
  "taskId": "task_id",
  "parentCommentId": "parent_comment_id"  // Optional, for replies
}
```

#### Get all comments for a task
```http
GET /api/comments/task/:taskId
Authorization: Bearer <token>
```

#### Update comment
```http
PUT /api/comments/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Updated comment content"
}
```

#### Delete comment
```http
DELETE /api/comments/:id
Authorization: Bearer <token>
```

---

## 📁 Project Structure

```
TaskMaster/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB configuration
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Task.js              # Task model
│   │   ├── Team.js              # Team model
│   │   └── Comment.js           # Comment model
│   ├── controllers/
│   │   ├── auth.controller.js   # Authentication logic
│   │   ├── user.controller.js   # User management logic
│   │   ├── task.controller.js   # Task management logic
│   │   ├── team.controller.js   # Team management logic
│   │   └── comment.controller.js # Comment logic
│   ├── routes/
│   │   ├── auth.routes.js       # Auth routes
│   │   ├── user.routes.js       # User routes
│   │   ├── task.routes.js       # Task routes
│   │   ├── team.routes.js       # Team routes
│   │   └── comment.routes.js    # Comment routes
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   ├── errorHandler.js      # Global error handler
│   │   ├── validator.js         # Request validation
│   │   └── upload.js            # File upload handler
│   ├── utils/
│   │   └── jwt.js               # JWT utilities
│   └── app.js                   # Express app setup
├── uploads/                     # Uploaded files directory
├── server.js                    # Entry point
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Passwords are hashed using bcryptjs with salt
- **Input Validation**: All inputs are validated using express-validator
- **Authorization**: Role-based access control for teams
- **File Upload Security**: Restricted file types and size limits
- **Error Handling**: Comprehensive error handling without exposing sensitive information

## 🎯 User Stories Implemented

✅ **User Registration & Authentication**
- Users can create accounts and log in securely
- JWT-based session management

✅ **Profile Management**
- Users can view and update their profiles
- Secure password changes

✅ **Task Management**
- Create tasks with title, description, and due date
- View all assigned tasks
- Mark tasks as completed
- Assign tasks to team members
- Filter tasks by status
- Search tasks by title or description

✅ **Team Collaboration**
- Create teams/projects
- Invite team members
- Add comments to tasks
- Upload attachments to tasks

✅ **Secure Logout**
- Users can securely log out

## 🚀 Future Enhancements

- [ ] Real-time notifications using WebSockets or Server-Sent Events
- [ ] AI-powered task description generation
- [ ] Email notifications for task assignments
- [ ] Task activity history and audit logs
- [ ] Recurring tasks
- [ ] Task dependencies
- [ ] Time tracking
- [ ] Analytics dashboard
- [ ] Export functionality (PDF, CSV)

## 🧪 Testing

You can test the API using tools like:
- **Postman**: Import the endpoints and test manually
- **cURL**: Use command-line requests
- **Thunder Client**: VS Code extension for API testing

### Example cURL Request

```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🐛 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error message here",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## 📝 Best Practices Followed

- ✅ RESTful API design principles
- ✅ Clean code organization with MVC pattern
- ✅ Comprehensive input validation
- ✅ Secure password handling
- ✅ JWT-based authentication
- ✅ Error handling middleware
- ✅ MongoDB indexing for performance
- ✅ Modular and maintainable code structure
- ✅ Environment-based configuration
- ✅ Proper HTTP status codes and responses

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Created as part of the Airtribe Backend Development Project

## 📞 Support

For support or questions, please open an issue in the GitHub repository.

---

**Note**: This is a backend API project. For a complete application, you'll need to build a frontend client that consumes these APIs.
