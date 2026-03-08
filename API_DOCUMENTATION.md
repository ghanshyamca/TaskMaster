# TaskMaster API Documentation

## Overview
This document provides detailed API endpoint documentation for the TaskMaster backend system.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Common Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [...]  // Optional validation errors
}
```

## Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **500**: Server Error

---

## API Endpoints

### Health Check

#### GET /api/health
Check if the API is running.

**Response:**
```json
{
  "status": "OK",
  "message": "TaskMaster API is running"
}
```

---

## Authentication Endpoints

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validations:**
- `name`: Required, max 50 characters
- `email`: Required, valid email format
- `password`: Required, min 6 characters

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### POST /api/auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### GET /api/auth/me
Get current user's profile.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "65f1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "bio": "Software Developer",
    "teams": [
      {
        "id": "65f9876543210abcdef54321",
        "name": "Development Team",
        "description": "Main dev team"
      }
    ],
    "createdAt": "2026-03-01T10:00:00.000Z",
    "updatedAt": "2026-03-08T15:30:00.000Z"
  }
}
```

---

### POST /api/auth/logout
Logout current user.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## User Endpoints

### GET /api/users/:id
Get user profile by ID.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: User ID

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "65f1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "bio": "Software Developer",
    "teams": [...],
    "createdAt": "2026-03-01T10:00:00.000Z"
  }
}
```

---

### PUT /api/users/:id
Update user profile.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: User ID (must be your own ID)

**Request Body:**
```json
{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "bio": "Senior Software Developer",
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

**Note:** All fields are optional. To change password, both `currentPassword` and `newPassword` are required.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ... }
}
```

---

### GET /api/users/search
Search for users by name or email.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Query Parameters:**
- `q`: Search query (min 2 characters)

**Example:**
```
GET /api/users/search?q=john
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com"
    },
    {
      "id": "65f2345678901abcdef23456",
      "name": "Johnny Smith",
      "email": "johnny@example.com"
    }
  ]
}
```

---

## Task Endpoints

### POST /api/tasks
Create a new task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "title": "Implement user authentication",
  "description": "Add JWT-based authentication to the API",
  "dueDate": "2026-03-15T23:59:59.000Z",
  "priority": "high",
  "assignedTo": "65f1234567890abcdef12345",
  "team": "65f9876543210abcdef54321",
  "tags": ["authentication", "security", "api"]
}
```

**Validations:**
- `title`: Required, max 200 characters
- `description`: Required, max 2000 characters
- `dueDate`: Required, ISO 8601 date format
- `priority`: Optional, one of [low, medium, high, urgent]
- `assignedTo`: Optional, valid user ID
- `team`: Optional, valid team ID (you must be a member)
- `tags`: Optional, array of strings

**Success Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "65f3456789012abcdef34567",
    "title": "Implement user authentication",
    "description": "Add JWT-based authentication to the API",
    "status": "open",
    "priority": "high",
    "dueDate": "2026-03-15T23:59:59.000Z",
    "creator": {
      "id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "assignedTo": { ... },
    "team": { ... },
    "tags": ["authentication", "security", "api"],
    "attachments": [],
    "createdAt": "2026-03-08T10:00:00.000Z",
    "updatedAt": "2026-03-08T10:00:00.000Z"
  }
}
```

---

### GET /api/tasks
Get all tasks with filtering, sorting, and pagination.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Query Parameters:**
- `status`: Filter by status [open, in-progress, completed, archived]
- `priority`: Filter by priority [low, medium, high, urgent]
- `assignedTo`: Filter by assigned user ID
- `team`: Filter by team ID
- `search`: Text search in title and description
- `sortBy`: Sort field (default: createdAt)
- `order`: Sort order [asc, desc] (default: desc)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

**Example:**
```
GET /api/tasks?status=open&priority=high&search=authentication&page=1&limit=10
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "total": 15,
  "page": 1,
  "pages": 2,
  "data": [
    {
      "id": "65f3456789012abcdef34567",
      "title": "Implement user authentication",
      "description": "Add JWT-based authentication to the API",
      "status": "open",
      "priority": "high",
      "dueDate": "2026-03-15T23:59:59.000Z",
      "creator": { ... },
      "assignedTo": { ... },
      "team": { ... },
      "tags": ["authentication", "security"],
      "createdAt": "2026-03-08T10:00:00.000Z"
    },
    // ... more tasks
  ]
}
```

---

### GET /api/tasks/:id
Get a single task by ID.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Task ID

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "65f3456789012abcdef34567",
    "title": "Implement user authentication",
    "description": "Add JWT-based authentication to the API",
    "status": "open",
    "priority": "high",
    "dueDate": "2026-03-15T23:59:59.000Z",
    "creator": { ... },
    "assignedTo": { ... },
    "team": { ... },
    "tags": ["authentication", "security"],
    "attachments": [
      {
        "filename": "file-1234567890-123456789.pdf",
        "originalName": "requirements.pdf",
        "path": "uploads/file-1234567890-123456789.pdf",
        "mimetype": "application/pdf",
        "size": 524288,
        "uploadedBy": { ... },
        "uploadedAt": "2026-03-08T11:00:00.000Z"
      }
    ],
    "createdAt": "2026-03-08T10:00:00.000Z",
    "updatedAt": "2026-03-08T11:00:00.000Z"
  }
}
```

---

### PUT /api/tasks/:id
Update a task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Task ID

**Request Body:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "in-progress",
  "priority": "urgent",
  "dueDate": "2026-03-20T23:59:59.000Z",
  "assignedTo": "65f1234567890abcdef12345",
  "tags": ["authentication", "urgent"]
}
```

**Note:** Only creator or assignedTo user can update. All fields optional.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": { ... }
}
```

---

### DELETE /api/tasks/:id
Delete a task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Task ID

**Note:** Only the task creator can delete.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

### POST /api/tasks/:id/attachments
Upload an attachment to a task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: multipart/form-data
```

**Path Parameters:**
- `id`: Task ID

**Form Data:**
- `file`: File to upload

**Supported File Types:**
- Images: JPEG, JPG, PNG, GIF
- Documents: PDF, DOC, DOCX, TXT, XLS, XLSX

**Max File Size:** 5MB (configured in .env)

**Success Response (200):**
```json
{
  "success": true,
  "message": "Attachment uploaded successfully",
  "data": {
    "filename": "file-1234567890-123456789.pdf",
    "originalName": "document.pdf",
    "path": "uploads/file-1234567890-123456789.pdf",
    "mimetype": "application/pdf",
    "size": 524288,
    "uploadedBy": "65f1234567890abcdef12345",
    "uploadedAt": "2026-03-08T11:00:00.000Z"
  }
}
```

---

## Team Endpoints

### POST /api/teams
Create a new team.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "name": "Development Team",
  "description": "Main development team for the project"
}
```

**Validations:**
- `name`: Required, max 100 characters
- `description`: Optional, max 500 characters

**Success Response (201):**
```json
{
  "success": true,
  "message": "Team created successfully",
  "data": {
    "id": "65f9876543210abcdef54321",
    "name": "Development Team",
    "description": "Main development team for the project",
    "creator": { ... },
    "members": [
      {
        "user": { ... },
        "role": "owner",
        "joinedAt": "2026-03-08T10:00:00.000Z"
      }
    ],
    "invitations": [],
    "createdAt": "2026-03-08T10:00:00.000Z"
  }
}
```

---

### GET /api/teams
Get all teams for the current user.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "65f9876543210abcdef54321",
      "name": "Development Team",
      "description": "Main dev team",
      "creator": { ... },
      "members": [ ... ],
      "createdAt": "2026-03-08T10:00:00.000Z"
    },
    // ... more teams
  ]
}
```

---

### GET /api/teams/:id
Get a single team with recent tasks.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "team": {
      "id": "65f9876543210abcdef54321",
      "name": "Development Team",
      "description": "Main development team",
      "creator": { ... },
      "members": [
        {
          "user": {
            "id": "65f1234567890abcdef12345",
            "name": "John Doe",
            "email": "john@example.com",
            "bio": "Developer"
          },
          "role": "owner",
          "joinedAt": "2026-03-08T10:00:00.000Z"
        }
      ],
      "invitations": [
        {
          "email": "newmember@example.com",
          "invitedBy": { ... },
          "status": "pending",
          "invitedAt": "2026-03-08T11:00:00.000Z"
        }
      ],
      "createdAt": "2026-03-08T10:00:00.000Z"
    },
    "recentTasks": [ ... ]
  }
}
```

---

### PUT /api/teams/:id
Update team details.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Request Body:**
```json
{
  "name": "Updated Team Name",
  "description": "Updated description"
}
```

**Note:** Only owner or admin can update.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Team updated successfully",
  "data": { ... }
}
```

---

### DELETE /api/teams/:id
Delete a team.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Note:** Only the team owner can delete.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Team deleted successfully"
}
```

---

### POST /api/teams/:id/invite
Invite a user to the team by email.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Request Body:**
```json
{
  "email": "newmember@example.com"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Invitation sent successfully",
  "data": {
    "email": "newmember@example.com",
    "invitedBy": "65f1234567890abcdef12345",
    "status": "pending",
    "invitedAt": "2026-03-08T11:00:00.000Z"
  }
}
```

---

### POST /api/teams/:id/accept-invitation
Accept a team invitation.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Note:** Your email must match a pending invitation.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Successfully joined the team",
  "data": { ... }
}
```

---

### DELETE /api/teams/:id/members/:userId
Remove a member from the team.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID
- `userId`: User ID to remove

**Note:** Only owner or admin can remove members. Cannot remove owner.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Member removed successfully"
}
```

---

### POST /api/teams/:id/leave
Leave a team.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Team ID

**Note:** Owner cannot leave. Must transfer ownership or delete team.

**Success Response (200):**
```json
{
  "success": true,
  "message": "You have left the team"
}
```

---

## Comment Endpoints

### POST /api/comments
Add a comment to a task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Request Body:**
```json
{
  "content": "This is a comment on the task",
  "taskId": "65f3456789012abcdef34567",
  "parentCommentId": "65f4567890123abcdef45678"  // Optional, for replies
}
```

**Validations:**
- `content`: Required, max 1000 characters
- `taskId`: Required, valid task ID
- `parentCommentId`: Optional, valid comment ID

**Success Response (201):**
```json
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "id": "65f5678901234abcdef56789",
    "content": "This is a comment on the task",
    "task": "65f3456789012abcdef34567",
    "author": {
      "id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "parentComment": "65f4567890123abcdef45678",
    "edited": false,
    "createdAt": "2026-03-08T12:00:00.000Z"
  }
}
```

---

### GET /api/comments/task/:taskId
Get all comments for a task.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `taskId`: Task ID

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": "65f5678901234abcdef56789",
      "content": "This is a comment",
      "task": "65f3456789012abcdef34567",
      "author": { ... },
      "parentComment": null,
      "edited": false,
      "createdAt": "2026-03-08T12:00:00.000Z"
    },
    // ... more comments
  ]
}
```

---

### PUT /api/comments/:id
Update a comment.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Comment ID

**Request Body:**
```json
{
  "content": "Updated comment content"
}
```

**Note:** Only the comment author can update.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Comment updated successfully",
  "data": {
    "id": "65f5678901234abcdef56789",
    "content": "Updated comment content",
    "edited": true,
    "editedAt": "2026-03-08T13:00:00.000Z",
    // ... other fields
  }
}
```

---

### DELETE /api/comments/:id
Delete a comment.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Path Parameters:**
- `id`: Comment ID

**Note:** Only the comment author can delete. Deletes all replies too.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Comment deleted successfully"
}
```

---

## Error Codes Reference

### 400 Bad Request
- Invalid input data
- Validation errors
- Business logic violations

### 401 Unauthorized
- Missing or invalid JWT token
- Invalid credentials

### 403 Forbidden
- Insufficient permissions
- Not authorized for the resource

### 404 Not Found
- Resource doesn't exist
- Invalid ID

### 500 Internal Server Error
- Database errors
- Unexpected server errors

---

## Rate Limiting
Currently, no rate limiting is implemented. Consider adding rate limiting middleware for production.

## CORS
CORS is enabled for all origins in development. Configure appropriately for production.

## File Access
Uploaded files can be accessed at:
```
http://localhost:5000/uploads/filename
```

---

*Last Updated: March 8, 2026*
