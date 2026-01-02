# Calendar Display

A lightweight calendar display for showing events on a Raspberry Pi or similar device in kiosk mode.

## Features

- Monthly calendar grid view
- Event display on respective days
- Today's events summary
- Auto-refresh every minute
- No build step required - pure HTML/CSS/JS
- Uses Tailwind CDN for styling

## Setup

1. **Configure the API URL:**
   Edit `main.js` and update the `API_BASE_URL` constant:
   ```javascript
   const API_BASE_URL = 'http://your-backend-url:3001/api';
   ```

2. **Open in browser:**
   Simply open `index.html` in a web browser, or serve it via a web server.

3. **For Raspberry Pi kiosk mode:**
   - Set Chrome to open this file on startup
   - Use kiosk mode: `chromium-browser --kiosk file:///path/to/index.html`
   - Or serve it via a simple HTTP server

## Configuration

- **API_BASE_URL**: Backend API endpoint (default: `http://localhost:3001/api`)
- **REFRESH_INTERVAL**: How often to refresh events in milliseconds (default: 60000 = 1 minute)

## Display

- Shows current month calendar
- Events appear as colored badges on their respective days
- Click "Previous" or "Next" to navigate months
- Today's date is highlighted in blue
- "Today's Events" section shows all events for the current day

## Styling

Uses Tailwind CSS via CDN, so no build step is required. Custom styles are in `style.css`.

