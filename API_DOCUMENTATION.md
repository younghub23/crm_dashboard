# CRM Platform API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication
All endpoints except `/auth/register` and `/auth/login` require authentication using JWT Bearer token.

### Headers
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

---

## Authentication Endpoints

### Register User
Create a new user account.

```http
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt-token"
}
```

### Login
Authenticate and receive JWT token.

```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt-token"
}
```

### Get Current User
Get authenticated user's profile.

```http
GET /auth/me
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "lastLogin": "2024-01-01T00:00:00.000Z",
    "_count": {
      "contacts": 10,
      "meetings": 5,
      "followUps": 3
    }
  }
}
```

### Update Profile
Update user profile information.

```http
PUT /auth/profile
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith"
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Smith",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Change Password
Change user password.

```http
PUT /auth/change-password
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

**Response (200):**
```json
{
  "message": "Password changed successfully"
}
```

---

## Contacts Endpoints

### Get All Contacts
Retrieve all contacts with optional filters.

```http
GET /contacts?type=professional&search=john&page=1&limit=50
```

**Query Parameters:**
- `type` (optional): Filter by contact type (`personal` or `professional`)
- `search` (optional): Search by name, email, or company
- `tags` (optional): Filter by tags
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)

**Response (200):**
```json
{
  "contacts": [
    {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "+1-555-0100",
      "company": "Tech Corp",
      "jobTitle": "CEO",
      "contactType": "professional",
      "tags": "[\"client\", \"important\"]",
      "notes": "Key decision maker",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "_count": {
        "meetings": 3,
        "followUps": 2
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

### Get Single Contact
Retrieve detailed contact information.

```http
GET /contacts/:id
```

**Response (200):**
```json
{
  "contact": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+1-555-0100",
    "company": "Tech Corp",
    "jobTitle": "CEO",
    "contactType": "professional",
    "tags": "[\"client\", \"important\"]",
    "notes": "Key decision maker",
    "meetings": [
      {
        "id": "uuid",
        "meeting": {
          "id": "uuid",
          "title": "Discovery Call",
          "meetingDate": "2024-01-01T00:00:00.000Z",
          "meetingType": "discovery"
        }
      }
    ],
    "followUps": [
      {
        "id": "uuid",
        "title": "Follow up on proposal",
        "followUpDate": "2024-01-05T00:00:00.000Z",
        "priority": "high",
        "status": "pending"
      }
    ]
  }
}
```

### Create Contact
Create a new contact.

```http
POST /contacts
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1-555-0100",
  "company": "Tech Corp",
  "jobTitle": "CEO",
  "contactType": "professional",
  "tags": "client,important",
  "notes": "Met at conference"
}
```

**Response (201):**
```json
{
  "message": "Contact created successfully",
  "contact": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    ...
  }
}
```

### Update Contact
Update an existing contact.

```http
PUT /contacts/:id
```

**Request Body:** (Same as Create Contact)

**Response (200):**
```json
{
  "message": "Contact updated successfully",
  "contact": { ... }
}
```

### Delete Contact
Delete a contact.

```http
DELETE /contacts/:id
```

**Response (200):**
```json
{
  "message": "Contact deleted successfully"
}
```

### Get Contact Statistics
Get contact statistics for the user.

```http
GET /contacts/stats
```

**Response (200):**
```json
{
  "total": 50,
  "byType": {
    "professional": 35,
    "personal": 15
  }
}
```

---

## Meetings Endpoints

### Get All Meetings
Retrieve all meetings with optional filters.

```http
GET /meetings?contactId=uuid&type=discovery&from=2024-01-01&to=2024-12-31
```

**Query Parameters:**
- `contactId` (optional): Filter by contact
- `type` (optional): Filter by meeting type
- `from` (optional): Start date
- `to` (optional): End date
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response (200):**
```json
{
  "meetings": [
    {
      "id": "uuid",
      "title": "Discovery Call",
      "description": "Initial meeting",
      "notes": "Meeting notes...",
      "meetingDate": "2024-01-01T10:00:00.000Z",
      "duration": 60,
      "location": "Zoom",
      "isVirtual": true,
      "meetingType": "discovery",
      "contacts": [ ... ],
      "followUps": [ ... ],
      "actionItems": [ ... ]
    }
  ],
  "pagination": { ... }
}
```

### Get Single Meeting
Retrieve detailed meeting information.

```http
GET /meetings/:id
```

**Response (200):**
```json
{
  "meeting": {
    "id": "uuid",
    "title": "Discovery Call",
    "description": "Initial meeting",
    "notes": "Detailed meeting notes...",
    "meetingDate": "2024-01-01T10:00:00.000Z",
    "duration": 60,
    "location": "Zoom",
    "isVirtual": true,
    "meetingUrl": "https://zoom.us/j/123",
    "meetingType": "discovery",
    "contacts": [
      {
        "id": "uuid",
        "contact": {
          "id": "uuid",
          "firstName": "John",
          "lastName": "Doe",
          ...
        }
      }
    ],
    "followUps": [ ... ],
    "actionItems": [
      {
        "id": "uuid",
        "description": "Send proposal",
        "isCompleted": false,
        "dueDate": "2024-01-05T00:00:00.000Z"
      }
    ]
  }
}
```

### Create Meeting
Create a new meeting.

```http
POST /meetings
```

**Request Body:**
```json
{
  "title": "Discovery Call",
  "description": "Initial meeting to discuss requirements",
  "notes": "Meeting notes here...",
  "meetingDate": "2024-01-01T10:00:00.000Z",
  "duration": 60,
  "location": "Zoom",
  "isVirtual": true,
  "meetingUrl": "https://zoom.us/j/123",
  "meetingType": "discovery",
  "contactIds": ["uuid1", "uuid2"],
  "actionItems": [
    {
      "description": "Send proposal",
      "dueDate": "2024-01-05T00:00:00.000Z"
    }
  ]
}
```

**Response (201):**
```json
{
  "message": "Meeting created successfully",
  "meeting": { ... }
}
```

### Update Meeting
Update an existing meeting.

```http
PUT /meetings/:id
```

**Request Body:** (Same as Create Meeting)

**Response (200):**
```json
{
  "message": "Meeting updated successfully",
  "meeting": { ... }
}
```

### Delete Meeting
Delete a meeting.

```http
DELETE /meetings/:id
```

**Response (200):**
```json
{
  "message": "Meeting deleted successfully"
}
```

### Update Action Item
Update a meeting's action item.

```http
PUT /meetings/:meetingId/action-items/:actionItemId
```

**Request Body:**
```json
{
  "isCompleted": true,
  "description": "Updated description",
  "dueDate": "2024-01-10T00:00:00.000Z"
}
```

**Response (200):**
```json
{
  "message": "Action item updated successfully",
  "actionItem": { ... }
}
```

---

## Follow-ups Endpoints

### Get All Follow-ups
Retrieve all follow-ups with filters.

```http
GET /follow-ups?status=pending&priority=high&upcoming=true&overdue=true
```

**Query Parameters:**
- `status` (optional): Filter by status (`pending`, `completed`, `cancelled`)
- `priority` (optional): Filter by priority (`low`, `medium`, `high`, `urgent`)
- `contactId` (optional): Filter by contact
- `upcoming` (optional): Get upcoming follow-ups (next 7 days)
- `overdue` (optional): Get overdue follow-ups

**Response (200):**
```json
{
  "followUps": [
    {
      "id": "uuid",
      "title": "Follow up on proposal",
      "description": "Check if they received the proposal",
      "priority": "high",
      "status": "pending",
      "followUpDate": "2024-01-05T00:00:00.000Z",
      "reminderDate": "2024-01-04T00:00:00.000Z",
      "recommendedSecondaryOutreach": "Send a brief email reminder",
      "contact": {
        "id": "uuid",
        "firstName": "John",
        "lastName": "Doe",
        ...
      },
      "meeting": {
        "id": "uuid",
        "title": "Discovery Call",
        "meetingDate": "2024-01-01T00:00:00.000Z"
      }
    }
  ],
  "pagination": { ... }
}
```

### Get Single Follow-up
Retrieve detailed follow-up information.

```http
GET /follow-ups/:id
```

**Response (200):**
```json
{
  "followUp": { ... }
}
```

### Create Follow-up
Create a new follow-up.

```http
POST /follow-ups
```

**Request Body:**
```json
{
  "title": "Follow up on proposal",
  "description": "Check if they received and reviewed the proposal",
  "contactId": "uuid",
  "meetingId": "uuid",
  "followUpDate": "2024-01-05T00:00:00.000Z",
  "priority": "high",
  "reminderDate": "2024-01-04T00:00:00.000Z",
  "recommendedSecondaryOutreach": "If no response, send brief email",
  "secondaryOutreachDate": "2024-01-07T00:00:00.000Z"
}
```

**Response (201):**
```json
{
  "message": "Follow-up created successfully",
  "followUp": { ... }
}
```

### Update Follow-up
Update an existing follow-up.

```http
PUT /follow-ups/:id
```

**Request Body:** (Same as Create Follow-up)

**Response (200):**
```json
{
  "message": "Follow-up updated successfully",
  "followUp": { ... }
}
```

### Complete Follow-up
Mark a follow-up as completed.

```http
POST /follow-ups/:id/complete
```

**Response (200):**
```json
{
  "message": "Follow-up marked as completed",
  "followUp": {
    "id": "uuid",
    "status": "completed",
    "completedAt": "2024-01-05T12:00:00.000Z",
    ...
  }
}
```

### Delete Follow-up
Delete a follow-up.

```http
DELETE /follow-ups/:id
```

**Response (200):**
```json
{
  "message": "Follow-up deleted successfully"
}
```

### Get Follow-up Statistics
Get follow-up statistics.

```http
GET /follow-ups/stats
```

**Response (200):**
```json
{
  "total": 15,
  "pending": 8,
  "overdue": 2,
  "completed": 7,
  "byPriority": {
    "urgent": 1,
    "high": 3,
    "medium": 4,
    "low": 0
  }
}
```

---

## Dashboard Endpoints

### Get Dashboard Overview
Get comprehensive dashboard data.

```http
GET /dashboard/overview
```

**Response (200):**
```json
{
  "dashboard": {
    "contacts": {
      "total": 50,
      "byType": {
        "professional": 35,
        "personal": 15
      },
      "newThisMonth": 5
    },
    "meetings": {
      "total": 25,
      "upcoming": [ ... ],
      "recent": [ ... ],
      "thisWeek": 3
    },
    "followUps": {
      "total": 15,
      "upcoming": [ ... ],
      "overdue": [ ... ],
      "byPriority": {
        "urgent": 1,
        "high": 3,
        "medium": 8,
        "low": 3
      }
    },
    "summary": {
      "totalContacts": 50,
      "totalMeetings": 25,
      "pendingFollowUps": 8,
      "overdueFollowUps": 2
    }
  }
}
```

### Get Activity Timeline
Get recent activity timeline.

```http
GET /dashboard/timeline?days=30&limit=50
```

**Query Parameters:**
- `days` (optional): Number of days to look back (default: 30)
- `limit` (optional): Maximum items (default: 50)

**Response (200):**
```json
{
  "timeline": [
    {
      "type": "meeting",
      "id": "uuid",
      "title": "Discovery Call",
      "meetingDate": "2024-01-01T00:00:00.000Z",
      "createdAt": "2023-12-20T00:00:00.000Z",
      "contacts": [ ... ]
    },
    {
      "type": "followUp",
      "id": "uuid",
      "title": "Follow up on proposal",
      "followUpDate": "2024-01-05T00:00:00.000Z",
      "status": "pending",
      "priority": "high",
      "createdAt": "2023-12-21T00:00:00.000Z",
      "contact": { ... }
    }
  ]
}
```

### Get Activity Summary
Get activity summary statistics.

```http
GET /dashboard/activity
```

**Response (200):**
```json
{
  "last7Days": {
    "meetings": 2,
    "followUpsCreated": 3,
    "followUpsCompleted": 5,
    "contactsCreated": 1
  },
  "last30Days": {
    "meetings": 8
  }
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Valid email is required",
      "value": "invalid-email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```

### 404 Not Found
```json
{
  "error": "Contact not found"
}
```

### 409 Conflict
```json
{
  "error": "A record with this unique field already exists",
  "field": ["email"]
}
```

### 429 Too Many Requests
```json
{
  "error": "Too many requests from this IP, please try again later."
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per window
- Applies to all `/api/*` endpoints

## Notes

- All dates are in ISO 8601 format
- All timestamps are in UTC
- Tags can be stored as JSON arrays or comma-separated strings
- The API uses camelCase for JSON properties
- All responses include appropriate HTTP status codes
