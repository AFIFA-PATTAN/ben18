# Statistics & Contact API Endpoints

## Statistics Endpoints

### Get Platform Statistics
Returns real-time statistics about the platform.

**Endpoint:** `GET /api/stats`  
**Access:** Public (no authentication required)

**Response:**
```json
{
  "success": true,
  "data": {
    "activeUsers": 45,
    "totalSessions": 123,
    "topicsCovered": 18,
    "satisfactionRate": 92,
    "totalConnections": 67,
    "averageRating": "4.6"
  }
}
```

### Get User Statistics
Returns statistics for a specific user.

**Endpoint:** `GET /api/stats/user/:userId`  
**Access:** Protected (requires authentication)

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionsHosted": 12,
    "sessionsJoined": 34,
    "totalSessions": 46,
    "connections": 15,
    "averageRating": "4.8",
    "totalFeedback": 28
  }
}
```

## Contact Endpoints

### Submit Contact Form
Allows anyone to submit a contact message.

**Endpoint:** `POST /api/contact`  
**Access:** Public (no authentication required)

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question about the platform",
  "message": "I would like to know more about..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Your message has been sent successfully. We'll get back to you soon!",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "createdAt": "2025-10-17T10:30:00.000Z"
  }
}
```

### Get All Contact Messages
Retrieve all contact messages (admin use).

**Endpoint:** `GET /api/contact?status=new`  
**Access:** Protected (requires authentication)

**Query Parameters:**
- `status` (optional): Filter by status (new, read, replied, archived)

**Response:**
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "subject": "Question",
      "message": "...",
      "status": "new",
      "createdAt": "2025-10-17T10:30:00.000Z"
    }
  ]
}
```

### Update Contact Message Status
Update the status of a contact message.

**Endpoint:** `PUT /api/contact/:id`  
**Access:** Protected (requires authentication)

**Request Body:**
```json
{
  "status": "read"
}
```

**Valid Status Values:**
- `new` - Newly received message
- `read` - Message has been read
- `replied` - Response has been sent
- `archived` - Message archived

## Usage in Frontend

### Fetching Platform Stats
```javascript
const fetchStats = async () => {
  const response = await fetch('http://localhost:5000/api/stats')
  const data = await response.json()
  if (data.success) {
    console.log(data.data)
  }
}
```

### Submitting Contact Form
```javascript
const submitContact = async (formData) => {
  const response = await fetch('http://localhost:5000/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  })
  const data = await response.json()
  return data
}
```

## Database Models

### Contact Model
```javascript
{
  name: String,
  email: String,
  subject: String,
  message: String,
  status: String (enum: ['new', 'read', 'replied', 'archived']),
  createdAt: Date
}
```

## Notes
- Statistics are calculated in real-time from the database
- Contact form submissions are stored for admin review
- No authentication required for public endpoints
- User statistics require authentication
