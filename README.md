# Home Calendar

A home calendar system with OpenID Connect authentication, built with React, Node.js, and PostgreSQL.

## Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + Prisma
- **Database**: PostgreSQL
- **Authentication**: OpenID Connect via Authentik

## Development Setup

### Prerequisites

- Node.js 20.x or higher
- Docker and Docker Compose
- Authentik instance configured

### Quick Start

1. **Set up environment variables:**
```bash
cp env.example .env
# Edit .env with your configuration
cp .env backend/.env
```

2. **Start the development database:**
```bash
# Using Makefile (recommended)
make dev-db-up

# Or directly
docker-compose -f docker-compose.dev.yml up -d
```

3. **Set up and run backend (in terminal 1):**
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

4. **Set up and run frontend (in terminal 2):**
```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:3001`.

### Development Database Commands

```bash
# Start database
make dev-db-up

# Stop database
make dev-db-down

# View database logs
make dev-db-logs
```

### Development Database

The development database runs in Docker and persists data in a Docker volume. To reset it:

```bash
docker-compose -f docker-compose.dev.yml down -v
docker-compose -f docker-compose.dev.yml up -d
```

## Production Deployment

### Using Docker Compose

1. **Set up environment variables:**
```bash
cp env.example .env
# Edit .env with your production configuration
# Make sure to update:
# - OIDC_REDIRECT_URI to point to your production backend URL
# - FRONTEND_URL to point to your production frontend URL
```

2. **Build and start all services:**
```bash
# Using Makefile (recommended)
make prod-build

# Or directly
docker-compose up -d --build
```

3. **Migrations run automatically** on backend startup, but you can also run manually:
```bash
make prod-migrate
# Or
docker-compose exec backend npx prisma migrate deploy
```

4. **View logs:**
```bash
make prod-logs
# Or
docker-compose logs -f
```

5. **Stop services:**
```bash
make prod-down
# Or
docker-compose down
```

### Production Commands

```bash
# Build and start all services
make prod-build

# Start services (if already built)
make prod-up

# Stop services
make prod-down

# View logs
make prod-logs

# Run migrations manually
make prod-migrate
```

### Environment Variables

Make sure to set these in your `.env` file:

- `POSTGRES_USER` - PostgreSQL username
- `POSTGRES_PASSWORD` - PostgreSQL password
- `POSTGRES_DB` - Database name
- `OIDC_ISSUER_URL` - Your Authentik issuer URL
- `OIDC_CLIENT_ID` - Authentik client ID
- `OIDC_CLIENT_SECRET` - Authentik client secret
- `OIDC_REDIRECT_URI` - OIDC callback URL (backend URL + `/api/auth/callback`)
- `FRONTEND_URL` - Frontend URL for redirects

## Project Structure

```
.
├── backend/          # Node.js/Express API
├── frontend/         # React frontend
├── calendar/         # Calendar display (for Pi)
├── docker-compose.yml           # Production Docker setup
└── docker-compose.dev.yml       # Development database only
```

## API Endpoints

- `GET /api/events` - Get all events (public)
- `GET /api/events/:id` - Get specific event (public)
- `POST /api/events` - Create event (auth required)
- `PUT /api/events/:id` - Update event (auth required)
- `DELETE /api/events/:id` - Delete event (auth required)
- `GET /api/auth/login` - Initiate OIDC login
- `GET /api/auth/callback` - OIDC callback
- `GET /api/auth/me` - Get current user (auth required)
- `POST /api/auth/logout` - Logout
- `GET /api/calendar` - Public calendar endpoint

## License

ISC

