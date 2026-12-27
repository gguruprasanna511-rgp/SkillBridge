# SkillBridge AI API

Versioned base path: `/api/v1`. All successful responses use `{ "data": ... }`; errors use `{ "error": { "code": "...", "message": "...", "details": [...] } }`. IDs are MongoDB ObjectIds. Send JSON with `Content-Type: application/json`.

## Authentication

`POST /auth/register`

```json
{ "name": "Alex Morgan", "email": "alex@example.com", "password": "use-a-unique-password" }
```

`POST /auth/login`

```json
{ "email": "alex@example.com", "password": "use-a-unique-password" }
```

Registration and login return `{ data: { student, token, tokenType } }`. Use `Authorization: Bearer <token>` on protected endpoints. Tokens expire according to `JWT_EXPIRES_IN`. `GET /auth/me` returns the authenticated student. Password hashes are never included in API responses. There are no seeded or hardcoded student accounts.

Authentication endpoints are rate limited. Use HTTPS and a strong, unique `JWT_SECRET` in deployed environments.

## Endpoint index

All endpoints below except `POST /contact`, `GET /health`, and `GET /certificates/verify/:code` require a bearer token.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | API and MongoDB connection status |
| POST | `/auth/register` | Register a student |
| POST | `/auth/login` | Authenticate a student |
| GET | `/auth/me` | Read current student |
| GET, PUT | `/profile` | Read/update the user and related `StudentProfile` |
| GET, POST | `/skills` | List/add skills |
| PATCH, DELETE | `/skills/:skillId` | Edit/delete an owned skill |
| GET, POST | `/assessments` | List/create owned assessments |
| GET, DELETE | `/assessments/:assessmentId` | Read an assessment or delete an open assessment |
| PATCH | `/assessments/:assessmentId` | Edit an open assessment |
| POST | `/assessments/:assessmentId/submit` | Submit one answer per question and calculate a score |
| GET | `/assessments/results` | List the authenticated user’s assessment results |
| GET, DELETE | `/assessments/results/:resultId` | Read/delete an owned result (deleting reopens the assessment) |
| GET | `/skill-gaps?career=Frontend%20developer` | Compare skills against a supported career without storing a snapshot |
| POST | `/skill-gaps?career=Frontend%20developer` | Create and store an analysis snapshot |
| GET | `/skill-gaps/history` | List saved skill-gap analyses |
| DELETE | `/skill-gaps/:analysisId` | Delete an owned analysis |
| GET, POST | `/career-goals` | List/create career goals |
| GET | `/career-goals/options` | List supported career paths and skill requirements |
| PATCH, DELETE | `/career-goals/:goalId` | Update/delete an owned goal |
| GET, POST | `/roadmaps` | List/create learning roadmaps |
| PUT | `/roadmaps/:roadmapId` | Update roadmap title/target career |
| PATCH | `/roadmaps/:roadmapId/items/:itemId` | Set an incomplete item to planned/in progress |
| POST | `/roadmaps/:roadmapId/items/:itemId/complete` | Mark an owned roadmap item complete |
| GET | `/resources` | List active resources; optional `skill` and `format` filters |
| POST, PATCH, DELETE | `/resources[/:resourceId]` | Create/update/delete resources (admin only) |
| GET | `/projects/recommendations` | Get project templates; optional `skill` and `difficulty` filters |
| GET, POST | `/projects` | List/create owned projects |
| PATCH, DELETE | `/projects/:projectId` | Update/delete an owned project |
| GET | `/projects/:projectId/submissions` | List owned project submissions |
| POST | `/projects/:projectId/submit` | Submit project URL and/or reflection |
| DELETE | `/projects/:projectId/submissions/:submissionId` | Delete an unevaluated submission |
| POST | `/projects/:projectId/evaluate` | Apply the demo evaluation rubric to a submitted project |
| GET | `/progress` | Aggregate skill, roadmap, and project progress |
| GET, POST | `/progress/entries` | List/create learning activity records |
| PATCH, DELETE | `/progress/entries/:entryId` | Update/delete an owned progress record |
| GET | `/progress/achievements` | List earned achievements |
| GET | `/achievements` | List the authenticated user’s achievements |
| POST, PATCH, DELETE | `/achievements[/:achievementId]` | Manage achievements (admin only) |
| GET | `/certificates` | List owned certificates |
| POST | `/certificates` | Issue a certificate for an eligible evaluated project |
| DELETE | `/certificates/:certificateId` | Delete an owned certificate |
| PATCH | `/certificates/:certificateId/revoke` | Revoke a certificate (admin only) |
| GET | `/certificates/verify/:code` | Publicly verify a certificate |
| POST | `/ai/skill-gap` | Generate a validated AI skill-gap explanation |
| POST | `/ai/career-recommendations` | Rank supported career paths against minimized profile context |
| POST | `/ai/learning-roadmap` | Generate and save an AI learning roadmap |
| POST | `/ai/resource-recommendations` | Suggest topics and match active catalog resources |
| POST | `/ai/project-recommendations` | Rank projects from the configured project catalog |
| POST | `/ai/project-evaluation` | Generate coaching feedback for explicit user-provided project evidence |
| POST | `/ai/readiness-report` | Generate an explanation of the backend-calculated readiness indicator |
| GET | `/ai/history` | List owned AI analyses; optional supported `type` filter |
| POST | `/contact` | Validate and store a contact message |

Certificate issuance requires an owned project evaluated with a score of at least 70. Evaluation is explicitly a simple server-side demo rubric, not AI or human review. Career gap analysis uses a small curated catalog (Frontend developer, Data analyst, Product designer). Replace these sample rules with reviewed product data before treating results as authoritative.

### AI features

AI is optional at startup. Configure `AI_API_KEY` only in `backend/.env`; never add it to frontend configuration. `AI_API_BASE_URL`, `AI_MODEL`, and `AI_REQUEST_TIMEOUT_MS` are optional. The provider must implement the OpenAI-compatible chat-completions API and JSON response mode. Requests without an available key fail with HTTP 503 (`AI_NOT_CONFIGURED`); provider and response-validation failures return explicit errors. AI endpoints are authenticated and rate limited.

Every generation request requires explicit `{ "consent": true }`; otherwise validation returns HTTP 400. Each request sends only the data needed for that action: supported career/skill names and levels, required-skill targets, a broad education category, and experience years. It excludes name, email, phone, location, institution, profile biography, skill evidence, project URLs, and saved project reflections. Project evaluation separately requires an evidence summary written for that request; it sends the selected project title, skill tags, difficulty, and that summary only. Do not include private information, credentials, or source code in the evidence summary.

Provider responses are checked against bounded schemas and catalog entries before being returned or saved. Generated analyses are owned by the authenticated student and stored in `AIAnalysis`; generated roadmaps are also stored in `LearningRoadmap`. Readiness scores are computed by the API from skill coverage (65%), roadmap completion (20%), and evaluated-project evidence (15%); AI supplies explanatory text, not the numeric score. Project-evaluation scores are coaching estimates and do not change the project's official demo-rubric result or certificate eligibility. AI career-fit and readiness values are directional guidance, not hiring predictions.

Tests use a deterministic fake provider and do not require a live AI key. Live provider connectivity and live generation require an operator-configured key; tests do not imply live provider availability.

Admin-only resource, achievement, and certificate-revocation operations require a trusted operator to set the account `role` to `admin` directly in MongoDB Atlas or through a future operator-only provisioning workflow. There is intentionally no public API for self-elevating a role.

### Example protected request

```http
GET /api/v1/skills HTTP/1.1
Host: localhost:4000
Authorization: Bearer <token>
```

### Assessment creation shape

Each question includes its correct option index. Correct answers are removed from assessment responses; the score is returned only after submission.

```json
{
  "title": "JavaScript basics",
  "questions": [
    {
      "prompt": "Which method transforms each array item?",
      "options": ["map", "filter", "find"],
      "correctOption": 0,
      "skillName": "JavaScript"
    }
  ]
}
```

Submit with `POST /assessments/:assessmentId/submit`:

```json
{
  "answers": [
    { "questionId": "<question-object-id>", "selectedOption": 0 }
  ]
}
```

## MongoDB Atlas and local setup

1. Install Node.js 20.19 or newer (or a current supported LTS release).
2. Create an Atlas cluster and database user. Add the host machine’s IP address to Atlas Network Access; avoid `0.0.0.0/0` outside isolated development.
3. Copy `.env.example` to `.env`. Fill in `MONGODB_URI` and replace `JWT_SECRET` with a randomly generated secret of at least 32 characters. URL-encode special characters in the Atlas database username/password.
4. Install and start:

```powershell
npm install
npm run dev
```

AI can be enabled by setting `AI_API_KEY` in `backend/.env`. Without it, the API still starts and AI endpoints return the documented 503 response. Keep the key server-side and restart the API after changing `.env`.

Run the request-level checks with `npm test`. Test an actual Atlas connection independently with `npm run db:check`.

The connector always selects the `skillbridge_ai` database (using Mongoose `dbName`), irrespective of the database path in the Atlas URI. The API listens on `0.0.0.0:4000` only after a successful MongoDB connection. Startup exits with a sanitized error if configuration or the database connection is missing/invalid; it does not log the URI, credentials, or driver error details, and does not silently start in an unconnected state.

To verify a real connection, start the backend and confirm the safe startup message `Connected to MongoDB database skillbridge_ai.` Then request `GET http://localhost:4000/api/v1/health`; a healthy response has HTTP 200 and reports `"database":"connected"` and `"databaseName":"skillbridge_ai"`. A disconnected/unreachable database reports HTTP 503. If connection fails, check the Atlas database user, percent-encoding in its password, the cluster host in the URI, outbound network/TLS access, and the Atlas Network Access IP allowlist. Never paste the URI into logs or frontend code.

Set `CORS_ORIGINS` to a comma-separated list of exact frontend origins, such as `http://localhost:5173,http://10.0.0.25:5173`. For a frontend on another device, use the host machine’s LAN address and keep access limited to a trusted network. The API does not enable cookie authentication; send the bearer token in the `Authorization` header.

Set the frontend `VITE_API_URL` to `http://localhost:4000/api/v1` for local development, and include the exact frontend origin in `CORS_ORIGINS`. For LAN access, use the host machine's LAN address for both the frontend and API origins, then restart the backend. Do not put database credentials, signing secrets, or other private values in frontend environment variables.
