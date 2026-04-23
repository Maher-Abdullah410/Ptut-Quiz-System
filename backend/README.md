# PTUT Quiz Backend

Node.js + Express backend for the online quiz system with SQLite database.

## Setup

1. Copy environment file:
   - `cp .env.example .env` (or create `.env` manually on Windows)
2. Install dependencies:
   - `npm install`
3. Initialize database and seed data:
   - `npm run db:init`
4. Start development server:
   - `npm run dev`

Backend runs on `http://localhost:4000` by default.

## API Endpoints

- `GET /api/health` - health check
- `GET /api/quizzes` - list quizzes
- `GET /api/quizzes/:quizId/questions` - list questions for quiz
- `POST /api/quizzes` - create quiz
- `DELETE /api/quizzes/:quizId` - delete quiz

### Create quiz payload

```json
{
  "title": "Java Basics",
  "description": "Beginner-level Java quiz",
  "department": "IT",
  "timeLimit": 10,
  "createdBy": "u9",
  "isActive": true,
  "questions": [
    {
      "text": "What does API stand for?",
      "options": [
        "Application Programming Interface",
        "Advanced Program Integration",
        "Applied Process Interface",
        "Automated Program Input"
      ],
      "correctAnswer": 0
    }
  ]
}
```
