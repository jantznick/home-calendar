# Home Calendar Frontend

React + Vite frontend for the home calendar application.

## Features

- OpenID Connect authentication via Authentik
- View all calendar events
- Create, edit, and delete events (when authenticated)
- Tailwind CSS for styling
- React Context for state management

## Setup

1. Install dependencies:
```bash
npm install
```

2. Make sure the backend is running on `http://localhost:3001`

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Configuration

The frontend is configured to proxy API requests to the backend. Update `vite.config.js` if your backend runs on a different port.

## Authentication Flow

1. User clicks "Sign in with Authentik"
2. Frontend calls `/api/auth/login` to get the authorization URL
3. User is redirected to Authentik
4. After authentication, Authentik redirects back to `/api/auth/callback`
5. Backend sets the authentication cookie
6. Frontend refreshes and shows the authenticated state

## Project Structure

- `src/App.jsx` - Main app component with routing logic
- `src/context/AuthContext.jsx` - Authentication state management
- `src/components/` - React components
  - `Login.jsx` - Login page
  - `EventList.jsx` - List of events with CRUD operations
  - `EventForm.jsx` - Form for creating/editing events
  - `Header.jsx` - App header with user info
- `src/api/` - API utility functions
  - `auth.js` - Authentication API calls
  - `events.js` - Events API calls

