# Smart Nagarpalika: Ward & Route-Wise Waste Management System

MERN stack project (MongoDB Atlas, Express, React + Vite, Node) using **pnpm workspaces** and **shadcn/ui** (Tailwind CSS).

```
smart-nagarpalika/
  backend/    Express + Mongoose REST API (JWT, role-based access)
  frontend/   React + Vite + Tailwind + shadcn/ui
  docs/       Testing section, user guide, demo script, Postman collection, screenshots
  render.yaml Render blueprint for the API
```

## Quick start

Needs Node 22+ and pnpm (`npm i -g pnpm`).

```bash
# 1. install everything
pnpm install

# 2. configure the backend
cp backend/.env.example backend/.env
#    edit backend/.env: paste your MongoDB Atlas URI and a long random JWT_SECRET

# 3. create the first admin + sample wards, driver, citizen and route
pnpm seed

# 4. run API (http://localhost:5000) and web app (http://localhost:5173)
pnpm dev
```

Seeded logins (change them after first sign-in):

| Role    | Email                     | Password       |
|---------|---------------------------|----------------|
| Admin   | admin@nagarpalika.test    | Admin@12345    |
| Driver  | driver@nagarpalika.test   | Driver@12345   |
| Citizen | citizen@nagarpalika.test  | Citizen@12345  |

Residents can also register themselves at `/register` (always created as `citizen`).

## Roles

| Role    | Can do |
|---------|--------|
| admin   | CRUD users (create admins/drivers, disable accounts), wards, routes; generate daily tasks and watch completion per route; review complaints, filter them by status/ward/date and set status/notes; send pickup reminders; dashboard stats |
| driver  | See only the routes assigned to them; tick each street block of today's tasks as done |
| citizen | Browse the schedule by ward; create, edit, cancel own pending complaints with a photo; see pickup reminders in the app and by email |

Everyone can edit their own name, phone and password on the **Profile** page (citizens also their ward and tole).

Enforcement is on the server (`protect` + `authorize(...roles)` in `backend/src/middleware/auth.js`); the UI only hides what the API would reject anyway.

## Features added in this iteration

### Driver task logging

- `Task` model: `route`, `driver`, `date` (`YYYY-MM-DD` in `APP_TIMEZONE`), `blocks[{ name, completed, completedAt }]`. One task per route per day.
- Admin opens **Tasks**, picks a date and presses **Generate tasks**. A task is created for every route scheduled on that weekday, with one block per street. Routes without a driver or without streets are skipped and reported.
- Drivers open **Today's tasks** and tick each block. They can only list and update their own tasks.
- The admin overview shows **Task completion today** (%); the driver overview shows their own progress.

### Email notifications (Nodemailer)

- The citizen is emailed when an admin changes the status of their complaint.
- A `node-cron` job (default 18:00 every day, `REMINDER_CRON`) emails citizens whose ward is collected tomorrow. Admins can also press **Send pickup reminders** on the overview.
- Emails are sent after the API has responded, so they never slow down or fail a request.
- If `SMTP_HOST` is empty the server logs a warning and skips emails; it does not crash.
- Citizens also get an in-app reminder card on their overview (collections today and tomorrow).

### Cloud image storage (Cloudinary)

- Complaint photos are uploaded to Cloudinary instead of the server's disk (same limits: JPG/PNG/WEBP, 3 MB).
- The Cloudinary URL is stored on the complaint. The old image is deleted when a photo is replaced or the complaint is deleted.
- If Cloudinary is not configured, complaints without a photo still work; a complaint with a photo is rejected with a clear message.

### Security and polish

- `express-rate-limit`: 10 failed sign-ins per 15 minutes per IP, 20 registrations per 15 minutes per IP.
- `express-mongo-sanitize` plus `express-validator` rules on every write endpoint, with a length limit on every text field (also enforced in the Mongoose schemas).
- JSON body limit 100 kB, `helmet` headers, internal error details are never sent to the client, the server refuses to start without a proper `JWT_SECRET`.
- Loading, empty and error states (with a retry button) on every dashboard page.

## API summary (`/api`)

| Area | Endpoints |
|------|-----------|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/me` (profile, password) |
| Wards | `GET /wards` (public), `POST/PUT/DELETE /wards` (admin) |
| Users | `GET/POST/PUT/DELETE /users` (admin; `?role=`, `?q=`) |
| Routes | `GET /routes` (any signed-in user; `?ward=`), `POST/PUT/DELETE /routes` (admin) |
| Tasks | `GET /tasks` (admin: `?date=`, `?route=`; driver: own tasks, today by default), `POST /tasks/generate` (admin; optional `date`, `route`), `PATCH /tasks/:id/blocks/:blockId` (driver; `{ "completed": true }`), `DELETE /tasks/:id` (admin) |
| Complaints | `GET /complaints` (`?status=`, admin also `?ward=`, `?from=`, `?to=`), `POST /complaints` (citizen, multipart `image`), `PUT/DELETE /complaints/:id` |
| Notifications | `POST /notifications/pickup-reminders` (admin) |
| Stats | `GET /stats/overview` (data depends on role), `GET /stats/public` (public totals for the landing page) |
| Health | `GET /health` |

A Postman collection with every endpoint and example bodies for all three roles is in
`docs/postman/Smart-Nagarpalika.postman_collection.json` (import it, check the `baseUrl` variable, run the folders in order).

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Example / default | Purpose |
|----------|----------|-------------------|---------|
| `PORT` | no | `5000` | Port the API listens on (Render sets this itself) |
| `MONGO_URI` | **yes** | `mongodb+srv://user:pass@cluster.mongodb.net/smart_nagarpalika?retryWrites=true&w=majority` | MongoDB Atlas connection string |
| `JWT_SECRET` | **yes** | long random string (16+ characters) | Signs login tokens |
| `JWT_EXPIRES_IN` | no | `7d` | Token lifetime |
| `CLIENT_URL` | **yes in production** | `https://your-app.vercel.app,http://localhost:5173` | Origins allowed by CORS, comma-separated |
| `APP_TIMEZONE` | no | `Asia/Kathmandu` | Timezone for "today", task dates and the reminder schedule |
| `SMTP_HOST` | no | `smtp.gmail.com` | Mail server. Empty = emails disabled |
| `SMTP_PORT` | no | `587` | Mail server port |
| `SMTP_SECURE` | no | `false` | `true` for port 465 |
| `SMTP_USER` | no | `you@gmail.com` | Mail account |
| `SMTP_PASS` | no | 16-character Gmail app password | Mail password |
| `MAIL_FROM` | no | `Smart Nagarpalika <you@gmail.com>` | Sender shown in emails |
| `REMINDER_CRON` | no | `0 18 * * *` | When the daily pickup reminder runs |
| `CLOUDINARY_CLOUD_NAME` | no | `dxxxxxxx` | Cloudinary account. Without the three Cloudinary values photos are rejected |
| `CLOUDINARY_API_KEY` | no | | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | no | | Cloudinary API secret |
| `CLOUDINARY_FOLDER` | no | `smart-nagarpalika/complaints` | Folder for complaint photos |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | no | see `.env.example` | First admin created by `pnpm seed` |
| `LOGIN_RATE_LIMIT`, `REGISTER_RATE_LIMIT` | no | `10`, `20` | Requests allowed per IP per 15 minutes |

### Frontend (`frontend/.env`)

| Variable | Required | Example | Purpose |
|----------|----------|---------|---------|
| `VITE_API_URL` | **yes in production** | `https://smart-nagarpalika-api.onrender.com` | Origin of the API, without `/api`. Leave empty in development (Vite proxies `/api` to `localhost:5000`) |

## Deployment

Frontend on **Vercel**, API on **Render**, database on **MongoDB Atlas**.

### 0. Put the project in its own GitHub repository

`render.yaml` must be at the root of the repository, so the repository root has to be this `smart-nagarpalika` folder.

```bash
cd smart-nagarpalika
git init
git add .
git commit -m "Smart Nagarpalika"
git branch -M main
git remote add origin https://github.com/<you>/smart-nagarpalika.git
git push -u origin main
```

`.gitignore` already excludes `.env` and `atlas-credentials.env`. Check with `git status` that neither is listed before you commit.

### 1. Database: MongoDB Atlas

1. Atlas > **Database Access**: make sure a database user exists (username + password).
2. Atlas > **Network Access** > **Add IP Address** > **Allow access from anywhere** (`0.0.0.0/0`). Render's free plan has no fixed IP address.
3. Atlas > **Connect** > **Drivers**: copy the connection string and put the database name before the `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smart_nagarpalika?retryWrites=true&w=majority`
4. Seed it once from your computer (uses `backend/.env`): `pnpm seed`

### 2. API: Render

1. Render > **New** > **Blueprint** > connect the GitHub repository. Render reads `render.yaml`.
2. Render asks for the values marked as secrets. Fill in:
   - `MONGO_URI`: the Atlas string from step 1
   - `CLIENT_URL`: leave a placeholder such as `http://localhost:5173` for now (you set the real one in step 4)
   - `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: your mail settings, or leave empty to disable email
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: from the Cloudinary dashboard, or leave empty to disable photos
   - `JWT_SECRET` is generated by Render automatically
3. Press **Apply** and wait for the deploy. Open `https://<your-service>.onrender.com/api/health`: it must show `{"ok":true}`.

Without a blueprint: **New** > **Web Service**, build command `corepack enable && pnpm install --frozen-lockfile --filter backend`, start command `pnpm --filter backend start`, health check path `/api/health`, and add every backend variable from the table above plus `NODE_VERSION=22.19.0`.

### 3. Frontend: Vercel

1. Vercel > **Add New** > **Project** > import the same repository.
2. **Root Directory**: `frontend`. Framework preset: **Vite** (`frontend/vercel.json` sets the build command, output folder and the SPA rewrite so page refreshes on `/dashboard/...` work).
3. **Environment Variables**: `VITE_API_URL` = `https://<your-service>.onrender.com` (no trailing slash, no `/api`).
4. Deploy and copy the URL, e.g. `https://smart-nagarpalika.vercel.app`.

If the install step fails with a pnpm version error, add the environment variable `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel and redeploy (the repository pins `pnpm@11.5.0` in `package.json`).

### 4. Connect the two

1. Render > your service > **Environment**: set `CLIENT_URL` to the Vercel URL (keep local dev if you want: `https://smart-nagarpalika.vercel.app,http://localhost:5173`). Save; Render redeploys.
2. Open the Vercel URL, sign in as the seeded admin and change the seeded passwords on the Profile page.

### Things to know

- Render's free plan sleeps after about 15 minutes without traffic. The first request then takes up to a minute, and the daily reminder job only runs if the service is awake at that time. Use **Send pickup reminders** on the admin overview, or a paid plan, if reminders must be reliable.
- `VITE_API_URL` is read at build time. After changing it, redeploy the frontend.
- A CORS error in the browser console means `CLIENT_URL` on Render does not exactly match the address in the browser (scheme and host, no path).

## Adding more shadcn components

`frontend/components.json` is already set up, so from `frontend/` you can run:

```bash
pnpm dlx shadcn@latest add dropdown-menu tabs
```

## Documentation

- `docs/TESTING.md`: test cases for FR1 to FR8 with expected and actual results
- `docs/USER_GUIDE.md`: user guide per role with a screenshots checklist
- `docs/DEMO_SCRIPT.md`: short demo script for the viva
- `docs/postman/`: Postman collection
- `docs/screenshots/`: screenshots captured from the running application
