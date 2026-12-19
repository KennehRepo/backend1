# Task Manager — MERN Stack
project structure
manager-app/
│
├── .env
├── .gitignore
├── package.json
│
├── backend/
│   ├── server.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoute.js
│   └── controllers/
│       └── taskController.js
│
└── frontend/
    ├── src/
    ├── public/
    └── package.json
A React (Create React App) frontend, Express API, and MongoDB/Mongoose backend.

File	Changes
backend/server.js	 - MongoDB connection integrated directly; improved environment loading, CORS and health endpoint

backend/controllers/taskController.js	- Improved CRUD validation and error handling
backend/routes/taskRoute.js	- Added PATCH support
frontend/src/services/api.js	- New centralized Axios configuration
frontend/src/components/TaskList.jsx	- Updated API requests to prevent duplicated /api paths
frontend/src/App.jsx	- Updated API configuration usage
.gitignore	- Corrected frontend exclusion and environment protection
README.md	- Updated local and Render deployment instructions
## Local development

1. Install backend dependencies from the project root:

   ```bash
   npm install
   ```

2. Copy `backend/.env.example` to `backend/.env` (or create a root `.env`) and set a valid `MONGO_URI`. Set `CLIENT_URLS=http://localhost:3000`.

3. Install frontend dependencies:

   ```bash
   npm install --prefix frontend
   ```

4. Create `frontend/.env` from `frontend/.env.example`. For local development use `REACT_APP_API_URL=http://localhost:5000`.

5. Run the backend with `npm run dev` from the root, and the frontend with `npm start --prefix frontend` in a second terminal.

## Deploy on Render

Deploy the backend and frontend as **two separate Render services**.

### 1. Backend — Render Web Service

- Repository: this project repository
- Root Directory: leave blank (project root)
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Add environment variables:
  - `MONGO_URI`: your MongoDB Atlas connection string
  - `CLIENT_URLS`: the exact frontend origin, e.g. `https://your-frontend.onrender.com` (comma-separate additional allowed origins)
- Do not set a fixed `PORT`; Render supplies it automatically.

After deployment, test:
- `https://YOUR-BACKEND.onrender.com/`
- `https://YOUR-BACKEND.onrender.com/api/health`
- `https://YOUR-BACKEND.onrender.com/api/tasks`

The health endpoint should return JSON with `success: true`. The tasks endpoint should return JSON with `data` as an array.

### 2. Frontend — Render Static Site

- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `build`
- Add build environment variable:
  - `REACT_APP_API_URL`: `https://YOUR-BACKEND.onrender.com` (backend origin only; do not append `/api`)
- Trigger a fresh deploy after adding/changing this variable. Create React App embeds `REACT_APP_*` values at build time.

### Why the previous deployment returned 404

The previous `frontend/.env` pointed to `http://localhost:5000`. In a deployed browser, `localhost` means the visitor's own computer, not the Render backend. The old frontend also constructed `/api/tasks` independently in multiple components. This update centralizes URL construction in `frontend/src/services/api.js`; it appends `/api` exactly once and all components call `/tasks`.

The backend mounts the task router at `/api/tasks`, provides `/api/health`, and returns a descriptive JSON 404 for unknown routes.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Service/database health |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get one task |
| PUT/PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## Security and deployment notes

- Never commit `.env` files or share MongoDB credentials publicly.
- If a real MongoDB password or connection string was committed or shared, rotate it in MongoDB Atlas.
- Configure Atlas Network Access to permit the Render backend to connect. Avoid opening database access more broadly than necessary.
- Set `CLIENT_URLS` to the exact frontend origin, including `https://` and without a trailing slash.
- A 404 from `/api/tasks/:id` can also mean that the task ID does not exist; a 404 from `/api/tasks` usually indicates a wrong service URL or route path.
