# Home Calendar Backend API

Node.js/Express backend API for the home calendar system with OpenID Connect authentication via Authentik.

## Features

- OpenID Connect authentication using Authentik
- RESTful API for calendar events
- PostgreSQL database with Prisma ORM
- Public calendar endpoint for display (no auth required)
- Protected event management endpoints (auth required)

## Setup

### Prerequisites

- Node.js 20.x or higher
- PostgreSQL database
- Authentik instance configured with an OAuth2/OpenID Connect provider

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- `DATABASE_URL`: PostgreSQL connection string
- `OIDC_ISSUER_URL`: Your Authentik issuer URL (e.g., `https://authentik.yourdomain.com/application/o/home-calendar/`)
- `OIDC_CLIENT_ID`: Client ID from Authentik
- `OIDC_CLIENT_SECRET`: Client secret from Authentik
- `OIDC_REDIRECT_URI`: Callback URL (e.g., `http://localhost:5173/auth/callback`)

3. Set up the database:
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

4. Start the server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication

- `GET /api/auth/login` - Initiate OIDC login flow
- `GET /api/auth/callback` - Handle OIDC callback (sets authentication cookie)
- `GET /api/auth/me` - Get current user info (requires auth)
- `POST /api/auth/logout` - Logout and clear authentication cookie

### Events (Protected - requires authentication cookie)

- `GET /api/events` - Get all events for authenticated user
  - Query params: `startDate`, `endDate` (optional)
- `GET /api/events/:id` - Get specific event
- `POST /api/events` - Create new event
  - Body: `{ title, description?, startDate, endDate?, allDay? }`
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Calendar (Public - no auth required)

- `GET /api/calendar` - Get all events for display
  - Query params: `startDate`, `endDate` (optional)

### Health Check

- `GET /health` - Server health status

## Authenticating Requests

Authentication uses HTTP-only cookies. After logging in via `/api/auth/callback`, the access token is stored in an HTTP-only cookie named `accessToken`. All subsequent requests to protected endpoints will automatically include this cookie.

**Important**: Make sure your frontend sends credentials with requests:
- For fetch: `fetch(url, { credentials: 'include' })`
- For axios: `axios.defaults.withCredentials = true`

## Database Schema

- **User**: Stores user information linked to OpenID Connect `sub` claim
- **Event**: Calendar events with title, description, dates, and user association

## Development

- `npm run dev` - Start with auto-reload
- `npm run prisma:studio` - Open Prisma Studio to view/edit database
- `npm run prisma:migrate` - Create new migration
- `npm run prisma:generate` - Regenerate Prisma client

