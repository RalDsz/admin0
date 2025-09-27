# Forum Analysis Feature

This feature analyzes posts and comments from the MongoDB forum database using Google's Gemini AI to provide mental health insights including stress, anxiety, and depression scores.

## Features

- **Automated Analysis**: Runs every hour to analyze recent forum content
- **AI-Powered**: Uses Google Gemini AI to analyze mental health indicators
- **Caching**: Results are cached for 1 hour to improve performance
- **Dashboard Integration**: Displays detailed mental health scores on the dashboard
- **Admin Panel**: Manage scheduler and cache at `/admin`

## Setup

### 1. Environment Variables

Create a `.env.local` file with the following variables:

```bash
# MongoDB Connection
MONGO_DB_URI=mongodb+srv://admin:supersecure69@sukoon.dyicv6u.mongodb.net/?retryWrites=true&w=majority&appName=sukoon

# Google AI API Key for Gemini
GOOGLE_API_KEY=your_google_api_key_here

# NextAuth Configuration (if using auth)
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

### 2. Database Schema

The system expects the following collections in the `forum` database:

**Posts Collection:**
```json
{
  "_id": "ObjectId",
  "title": "string",
  "body": "string", 
  "author": "string",
  "createdAt": "ISO string",
  "score": "number (optional)"
}
```

**Comments Collection:**
```json
{
  "_id": "ObjectId",
  "postId": "ObjectId",
  "body": "string",
  "author": "string", 
  "createdAt": "ISO string"
}
```

### 3. API Endpoints

- `GET /api/stress` - Returns current stress analysis (now includes forum analysis)
- `GET /api/forum-analysis` - Returns detailed forum analysis
- `POST /api/forum-analysis` - Manage cache (clear-cache, cache-status)
- `GET /api/scheduler` - Get scheduler status
- `POST /api/scheduler` - Control scheduler (start, stop, run-now)

### 4. Admin Panel

Visit `/admin` to:
- Start/stop the analysis scheduler
- Run analysis immediately
- Clear cache
- View system status

## How It Works

1. **Data Collection**: Fetches posts and comments from the last 24 hours
2. **AI Analysis**: Sends content to Gemini AI for mental health analysis
3. **Scoring**: Returns scores (0-100) for stress, anxiety, depression, and overall
4. **Caching**: Results are cached for 1 hour to avoid excessive API calls
5. **Display**: Dashboard shows detailed breakdown of mental health indicators

## Configuration

### Analysis Parameters

- **Time Window**: Last 24 hours of content
- **Post Limit**: 50 posts maximum
- **Comment Limit**: 100 comments maximum
- **Cache Duration**: 1 hour
- **Analysis Frequency**: Every hour

### AI Prompt

The system uses a carefully crafted prompt to analyze:
- Language patterns indicating distress
- Emotional tone and sentiment
- Mentions of mental health struggles
- Crisis language or concerning statements
- Overall community mental health climate

## Monitoring

The system includes comprehensive logging and error handling:
- Console logs for all operations
- Fallback to cached data on errors
- Graceful degradation if AI analysis fails
- Status monitoring via admin panel

## Development

To test the system:

1. Start the development server: `npm run dev`
2. Visit `/admin` to manage the system
3. Use "Run Now" to trigger immediate analysis
4. Check the dashboard for results

## Production Deployment

The scheduler automatically starts in production mode. Ensure:
- MongoDB is accessible
- Google API key is valid
- Environment variables are set
- Database contains the required collections
