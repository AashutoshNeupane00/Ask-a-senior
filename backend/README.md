# Ask a Senior Backend

## Setup
1. Have MongoDB running locally, or create a free MongoDB Atlas cluster
2. `npm install`
3. `cp .env.example .env` and fill in `MONGO_URI` and `JWT_SECRET`
4. `npm run dev`

## Endpoints
| Method | Route | Auth | Body |
|---|---|---|---|
| POST | /api/auth/register | no | collegeId, fullName, email, password, academicYear (1-4) |
| POST | /api/auth/login | no | email, password |
| GET | /api/auth/me | Bearer token | - |
| GET | /api/health | no | - |
