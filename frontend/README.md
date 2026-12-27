# SkillBridge AI frontend

React, Vite, Tailwind CSS, React Router, Axios, Lucide, and Recharts frontend.

## Run locally

From the `frontend` directory:

```powershell
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). On Windows PowerShell systems that block `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.

## Access from another device on your network

The Vite dev server is configured to listen on all network interfaces. Keep the computer running the dev server and connect both devices to the same trusted local network. On the host computer, find its LAN IPv4 address with:

```powershell
ipconfig
```

On the other device, visit `http://<host-LAN-IP>:5173` (for example, `http://10.0.0.25:5173`). If it cannot connect, allow Node.js/Vite through Windows Firewall for private networks and confirm that the router does not isolate wireless clients. Do not expose the development server to the public internet.

## Build and preview

```powershell
npm run build
npm run preview
```

The production files are written to `dist/`.

## Backend integration

Start the backend from `backend/` with `npm run dev` after configuring its `.env` and confirming `http://localhost:4000/api/v1/health` reports a connected database. The frontend calls the versioned API directly; by default it uses the current page hostname on port `4000`, so the same setup works from another device on the LAN.

To override the API base URL, copy `.env.example` to `.env` and set `VITE_API_URL`:

```text
VITE_API_URL=http://localhost:4000/api/v1
```

For LAN access, use the backend host's LAN IP in `VITE_API_URL` if needed, and add the exact frontend origin (for example `http://10.0.0.25:5173`) to backend `CORS_ORIGINS`. Restart both servers after changing environment variables. Never put database credentials, JWT secrets, or other private keys in frontend environment variables; Vite variables are included in browser code.

Registration and login create real backend accounts; there are no demo credentials. The frontend stores the bearer token in `sessionStorage` for the current browser tab. Forgot-password requests are sent to the API, but the backend does not yet provide a recovery/email-delivery endpoint, so that flow reports the missing capability instead of showing a false success.

AI-assisted skill gaps, career matches, roadmaps, learning topics, project recommendations, project coaching, and readiness reports require a backend-configured AI provider key. Each generation action asks for consent and shows loading and API error states. Only minimized career/skill context is sent; project coaching sends a separate evidence summary that you write for that request, never the saved URL or reflection. Treat AI output as directional educational guidance, not an official grade or hiring prediction.
