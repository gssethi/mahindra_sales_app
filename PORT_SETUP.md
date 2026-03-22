# Port Configuration

## Current Setup

- **Backend API**: `http://localhost:3001` ✅
- **Frontend (React)**: `http://localhost:5173` ✅

## Why Different Ports?

The backend API and frontend need to run on different ports:
- Backend: Port 3001 (Express server)
- Frontend: Port 5173 (Vite dev server)

## Access the App

1. **Frontend**: http://localhost:5173
2. **Backend API**: http://localhost:3001/api

## Proxy Setup

The Vite config includes a proxy so API calls from the frontend automatically go to the backend:
- Frontend calls: `/api/auth/login`
- Vite proxy forwards to: `http://localhost:3001/api/auth/login`

## Restart Frontend

After changing the port, restart the frontend:

1. Stop the current frontend (Ctrl+C)
2. Start again:
   ```powershell
   npm run dev
   ```

The frontend should now start on **http://localhost:5173**

