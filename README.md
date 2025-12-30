# MyBaseCamp (EJS Edition)

MyBaseCamp is a lightweight project-management application inspired by Basecamp and adapted for small teams. This repository contains a server-side rendered Node.js + Express implementation using EJS templates.

**Features (Phase 1 — Completed)**
- User system
  - Sign up / Sign in / Sign out
  - Attachment
  - File upload
- Roles & permissions
  - Regular user
  - Admin
- Projects
  - Create, read, update, delete projects (CRUD)
  - Users see only their projects
  - Admins can manage all projects

**Tech Stack**
- Server: Node.js + Express
- Templating: EJS + `express-ejs-layouts`
- Authentication: `passport` + `passport-local`
- Sessions: `express-session`
- Database: SQLite with Sequelize ORM (`config/db.js`)
- Password hashing: `bcryptjs`
- Development: `nodemon`

(Dependencies are listed in `package.json`.)

**Quickstart / Setup**
1. Clone the repository:

   git clone <repo-url>

2. Change into the project directory:

   ```powershell
   cd c:\Users\User\Desktop\Basecamp-ejs
   ```

3. Install dependencies:

   ```powershell
   npm install
   ```

4. Start the app in development mode (uses `nodemon`):

   ```powershell
   npm start
   ```

5. Open your browser:

   - Check `server.js` for the configured port. Common ports are `http://localhost:3000` or `http://localhost:5000`.

For production you can run `node server.js` after setting up any required environment variables.

**Configuration**
- Database and ORM settings are in `config/db.js`. The project uses SQLite by default, which stores data in a file and requires no external DB server.

**Project Structure (high-level)**
- `server.js` — application entry point
- `routes/` — route definitions (`authRoutes.js`, `projectRoutes.js`, `adminRoutes.js`, `homeRoutes.js`)
- `controllers/` — route handlers and business logic
- `models/` — Sequelize models (`User.js`, `Project.js`, `ProjectMember.js`)
- `views/` — EJS templates and layouts
- `public/` — static assets (CSS, JS, images)
- `config/` — database and other configuration files
- `scripts/` — helper scripts (user checks, data dumps, etc.)

**Example Routes / Endpoints (approx.)**
- POST `/auth/signup` — Sign up
- POST `/auth/signin` — Sign in
- POST `/auth/signout` — Sign out
- GET `/projects` — List user's projects
- POST `/projects` — Create a project
- GET `/projects/:id` — Project detail
- PUT `/projects/:id` — Update a project
- DELETE `/projects/:id` — Delete a project

Admin-specific routes are defined in `routes/adminRoutes.js`.

Note: This repository uses server-side rendering with EJS for pages rather than exposing a full REST API for a separate frontend.

**Development Notes**
- Authentication uses `passport` with a local strategy plus `express-session`.
- Passwords are hashed with `bcryptjs`.
- Sequelize + `sqlite3` are used for models and persistence. The DB is stored in a local file by default.

**Contributing**
- Fork the repo, open issues, and send PRs.
- Follow existing code patterns for controllers, routes, and EJS views.
- When changing the DB schema, keep `config/db.js` and `models/` in sync.

**Authors**
- Kanan Karimli

**License**
- ISC (see `package.json`)

---

MyBaseCamp — Simple. Fast. Useful.
