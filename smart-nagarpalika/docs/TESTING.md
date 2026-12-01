# Testing

Project: Smart Nagarpalika: Ward & Route-Wise Waste Management System
Student: Robin Tamang (25028998)
Test date: 4 October 2026

## 1. Test approach

| Level | Tool | What was tested |
|-------|------|-----------------|
| API testing | Postman collection run with Newman (`docs/postman/Smart-Nagarpalika.postman_collection.json`) | Every REST endpoint for the admin, driver and citizen roles, including the refusals (401, 403, 409, 422) |
| Functional / UI testing | Chromium driven by a script, on the running application | Each dashboard page for each role, form submission, navigation guards, loading, empty and error states |
| Responsive testing | Chromium at 390 x 844 px | Driver task page on a phone-sized screen |
| Security testing | curl requests against the API | NoSQL injection, length limits, rate limiting, role escalation, file type and size limits |

## 2. Test environment

| Item | Value |
|------|-------|
| Backend | Node.js 22.19, Express 4, Mongoose 8, running on `http://localhost:5000` |
| Frontend | React 18 + Vite 5, running on `http://localhost:5173` |
| Database | MongoDB Atlas (cloud cluster), database `smart_nagarpalika` |
| Test data | Created by `pnpm seed`: 3 wards, 1 route ("Bazaar Morning Run", Sunday and Wednesday, 3 streets), 1 admin, 1 driver, 1 citizen |
| Browser | Chromium (headless), 1366 x 820 and 390 x 844 |

## 3. Summary of results

| Run | Executed | Passed | Failed |
|-----|----------|--------|--------|
| Postman collection (requests) | 61 | 61 | 0 |
| Postman collection (assertions) | 81 | 81 | 0 |
| UI checks in the browser | 21 | 21 | 0 |
| Browser console errors during the UI run | - | 0 found | - |

Average API response time in the Postman run was 156 ms (slowest request 467 ms), which is inside the two-second target in the non-functional requirements.

## 4. Functional test cases (FR1 to FR8)

"Evidence" names the Postman request or the screenshot in `docs/screenshots/` that shows the result.

### FR1: Registration and authentication

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC1.1 | Register a citizen | POST `/auth/register` with name, email, password | 201, a token is returned, role is `citizen`, password is not in the response | 201, token returned, role `citizen`, no password field | Pass |
| TC1.2 | Register with a short password | POST `/auth/register` with password `123` | 422 with a validation message | 422 "Password must be 6 to 72 characters" | Pass |
| TC1.3 | Log in as each role | POST `/auth/login` as admin, driver, citizen | 200 and a JWT; role matches the account | 200 for all three, roles `admin`, `driver`, `citizen` | Pass |
| TC1.4 | Log in with a wrong password | Enter a wrong password on the login page | Error message, user stays on the login page | "Invalid email or password" shown (401). Evidence: `04-login-invalid.png` | Pass |
| TC1.5 | Open a protected page without a token | GET `/auth/me` with no token; open `/dashboard` when signed out | 401 from the API; browser is redirected to `/login` | 401 "Not authenticated"; redirected to `/login` | Pass |
| TC1.6 | Role-based access (API) | Driver calls GET `/users`; citizen calls POST `/wards`; citizen calls GET `/tasks` | 403 for each | 403 "You do not have permission to do this" for each | Pass |
| TC1.7 | Role-based access (UI) | Citizen opens `/dashboard/users`; driver opens `/dashboard/complaints` | Redirected back to the dashboard; the menu does not show those pages | Redirected; menu items are hidden | Pass |
| TC1.8 | Password is stored hashed | Read the admin's `password` field from the `users` collection | A bcrypt hash, not plain text | 60-character bcrypt hash starting `$2…$10$` (cost factor 10) | Pass |
| TC1.9 | Edit own profile and password | PUT `/auth/me` with name and phone; change password with a wrong current password | Profile is saved; wrong current password is refused | 200 profile saved; 400 "Current password is incorrect". Evidence: `10-profile.png` | Pass |
| TC1.10 | Brute-force protection | Send repeated wrong passwords to `/auth/login` | 429 after the limit of failed attempts | 429 "Too many failed attempts. Please try again in 15 minutes." | Pass |

### FR2: Ward and route management (CRUD)

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC2.1 | Create a ward | Admin POST `/wards` (number 900) | 201, ward is returned | 201 | Pass |
| TC2.2 | Duplicate ward number | Admin POST `/wards` with the same number | 409 | 409 "number already exists" | Pass |
| TC2.3 | Update and delete a ward | Admin PUT then DELETE `/wards/:id` | 200 for both | 200 for both | Pass |
| TC2.4 | Delete a ward that still has routes | Admin DELETE a ward with a route | 409, ward is kept | 409 "This ward still has routes. Delete or move them first." | Pass |
| TC2.5 | Create a route with streets, days, vehicle and driver | Admin POST `/routes` | 201, route saved with ward and driver | 201. Evidence: `15-admin-routes.png`, `16-admin-route-edit.png` | Pass |
| TC2.6 | Route validation | POST `/routes` with day `Funday`; with a citizen as driver; with an unknown ward | 422 for each | 422 "Invalid collection day"; 422 "Selected driver is not an active driver account"; 422 "Selected ward does not exist" | Pass |
| TC2.7 | Update and delete a route | Admin PUT then DELETE `/routes/:id` | 200 for both; the route's tasks are removed with it | 200 for both | Pass |
| TC2.8 | Manage users | Admin creates, edits and deletes a driver account | 201, 200, 200 | 201, 200, 200. Evidence: `12-admin-users.png` | Pass |

### FR3: Citizen grievance portal (CRUD)

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC3.1 | File a complaint | Citizen fills in title and description and saves | Complaint appears in "My complaints" with status Pending | Listed with status Pending. Evidence: `08-citizen-new-complaint.png`, `09-citizen-complaints.png` | Pass |
| TC3.2 | Complaint without a title | POST `/complaints` with no title | 422 | 422 "Title is required" | Pass |
| TC3.3 | Edit a pending complaint | Citizen PUT `/complaints/:id` | 200, new title saved | 200 | Pass |
| TC3.4 | Edit or cancel after the status changed | Citizen PUT and DELETE once status is In Progress | 409 for both | 409 "Only pending complaints can be edited" / "can be cancelled" | Pass |
| TC3.5 | Another role files a complaint | Driver POST `/complaints` | 403 | 403 | Pass |
| TC3.6 | Photo type and size limits | Upload a PDF; upload a 4 MB image | 400 for both | 400 "Only JPG, PNG or WEBP images are allowed"; 400 "The photo must be 3 MB or smaller" | Pass |
| TC3.7 | Photo upload, replace and delete | File a complaint with a photo, replace the photo, delete the complaint | Image URL stored on the complaint; old image removed on replace and on delete | Passed against a local stand-in for the Cloudinary API (upload, upload, destroy old, destroy on delete). Not yet run against a real Cloudinary account | Partly tested |
| TC3.8 | Photo upload when Cloudinary is not configured | Upload a photo with no Cloudinary keys set | Clear error, server keeps running | 503 "Photo uploads are not available: image storage is not configured on the server" | Pass |

### FR4: Ward-wise schedule viewer

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC4.1 | Citizen sees their ward's schedule | Citizen opens Schedule | Routes of the citizen's ward with days, waste type, streets and start time | "Bazaar Morning Run", Sun and Wed, Organic, three streets, 07:00. Evidence: `06-citizen-schedule.png` | Pass |
| TC4.2 | Filter by ward | GET `/routes?ward=<id>` | Only routes of that ward | Every returned route belongs to that ward | Pass |
| TC4.3 | Ward with no routes | Choose a ward that has no route | Empty-state message | "No routes to show" message | Pass |

### FR5: Driver task completion logging

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC5.1 | Generate today's tasks | Admin presses Generate tasks | One task per route scheduled today, one block per street | 1 task created with 3 blocks. Evidence: `17-admin-tasks.png` | Pass |
| TC5.2 | Generate twice | Press Generate tasks again | Nothing is duplicated | 0 created, "Task already exists for this date" | Pass |
| TC5.3 | Driver sees only their own tasks | Driver opens Today's tasks; a second driver lists tasks | First driver sees the task; second driver sees none | 1 task for the assigned driver; empty list for the other driver | Pass |
| TC5.4 | Mark a block completed | Driver ticks "Main Road" | Block is checked, time is recorded, progress bar moves | Checked with a time; "1 of 3 blocks done", 33%. Evidence: `23-driver-tasks.png` | Pass |
| TC5.5 | Another user marks the block | Admin and a different driver call PATCH on the block | 403 for both | 403 "You do not have permission to do this"; 403 "Not your task" | Pass |
| TC5.6 | Invalid value | PATCH with `completed: "yes"` | 422 | 422 "completed must be true or false" | Pass |
| TC5.7 | Driver's assigned routes | Driver opens My routes | Only routes assigned to this driver | Only the driver's route. Evidence: `24-driver-routes.png` | Pass |

### FR6: Search and filtering

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC6.1 | Filter complaints by status | Admin chooses "Resolved" | Only resolved complaints, or an empty state | Empty state shown when none match. Evidence: `20-admin-complaints-filtered.png` | Pass |
| TC6.2 | Filter complaints by ward | GET `/complaints?status=Pending&ward=<id>` | Only pending complaints of that ward | All results Pending and in that ward | Pass |
| TC6.3 | Filter complaints by date | GET `/complaints?from=...&to=...` | Only complaints filed in that period | 200 with the complaints in range | Pass |
| TC6.4 | Invalid filter value | GET `/complaints?status=Nope` | 422 | 422 "Invalid status" | Pass |
| TC6.5 | Filter routes by ward | Admin picks a ward on the Routes page | Only that ward's routes | Only that ward's routes | Pass |
| TC6.6 | Search users | Admin types in the search box; filters by role | Matching users, or an empty state | Matching users; "No users found" when nothing matches. Evidence: `13-admin-users-empty.png` | Pass |

### FR7: Notification system

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC7.1 | In-app pickup reminder | Citizen opens the overview on a collection day | Card lists today's and tomorrow's collections in their ward | "Today (Sunday) · Bazaar Morning Run from 07:00". Evidence: `05-citizen-overview.png` | Pass |
| TC7.2 | Email on complaint status change | Admin changes a complaint to Resolved | Citizen receives one email with the new status; the API does not wait for the email | 1 email "Your complaint is now "Resolved"" delivered to a local test mail server; API answered in 0.27 s. Not yet sent to a real mailbox | Partly tested |
| TC7.3 | No email when the status is unchanged | Admin saves the same status again | No email | No email sent | Pass |
| TC7.4 | Pickup reminder email | Admin presses Send pickup reminders with a route scheduled tomorrow | Each citizen of that ward receives one email listing the route | 1 email "Waste collection tomorrow (Monday) in Ward 1 - Bazaar" delivered to a local test mail server | Partly tested |
| TC7.5 | SMTP not configured | Start the server with `SMTP_HOST` empty and change a complaint status | Warning in the log, server keeps working | Warning logged, request returned 200. Evidence: toast "Email is not configured on the server" | Pass |
| TC7.6 | Daily reminder schedule | Start the server | Job is scheduled for 18:00 Asia/Kathmandu | Log shows `[reminders] Scheduled "0 18 * * *" (Asia/Kathmandu)`. The scheduled run itself was not waited for | Partly tested |

### FR8: Administrative dashboard and reports

| ID | Test case | Steps | Expected result | Actual result | Status |
|----|-----------|-------|-----------------|---------------|--------|
| TC8.1 | Summary figures | Admin opens the overview | Counts of users by role, wards, routes, open and resolved complaints | All eight figures shown. Evidence: `11-admin-overview.png` | Pass |
| TC8.2 | Complaints per ward | Admin opens the overview after a complaint is filed | Table with total and open complaints per ward | "Ward 1 - Bazaar: 1 total, 1 open" | Pass |
| TC8.3 | Collection statistics | Driver ticks 1 of 3 blocks, admin refreshes | "Task completion today" shows 33%; Tasks page shows a progress bar per route | 33%, "1 of 3 blocks on 1 route" | Pass |
| TC8.4 | Uncollected route alert | Look for routes not finished today | Unfinished routes are highlighted | The Tasks page marks each route "Not started", "In progress" or "Completed". There is no separate alert, and figures are per route, not per ward | Partial |
| TC8.5 | Graphical summary | Look for charts | Charts of complaints and collection | Figures are shown as cards, a table and progress bars. No charts yet | Partial |
| TC8.6 | Role-specific overview | Driver and citizen open the overview | Driver sees own routes and progress; citizen sees own complaint counts | As expected. Evidence: `22-driver-overview.png`, `05-citizen-overview.png` | Pass |

## 5. Non-functional test cases

| ID | Requirement | Test | Expected result | Actual result | Status |
|----|-------------|------|-----------------|---------------|--------|
| NF1 | Security: NoSQL injection | Log in with `{"email": {"$ne": null}, "password": {"$ne": null}}`; call `/users?role[$ne]=admin` | Rejected | 422 for both | Pass |
| NF2 | Security: cross-site scripting | File a complaint titled `Bin overflowing <b>test</b>` and trigger the status email | Tags are shown as text, not run | Escaped as `&lt;b&gt;test&lt;/b&gt;` in the email; React escapes it on screen | Pass |
| NF3 | Security: input limits | Name of 81 characters, title of 121, description of 2001, password of 73, JSON body of 200 kB | Rejected | 422 for each field; 413 "Request is too large" for the body | Pass |
| NF4 | Security: privilege escalation | Citizen sends `role: "admin"` to PUT `/auth/me`; admin tries to disable their own account | Role unchanged; refused | Role still `citizen`; 400 "You cannot disable your own account" | Pass |
| NF5 | Security: error handling | Send malformed JSON; use an invalid id | Clean message, no stack trace | 400 "Invalid JSON"; 422 "Invalid id" | Pass |
| NF6 | Usability: responsive layout | Open Today's tasks at 390 px wide | No horizontal scrolling, menu usable | No overflow. Evidence: `25-mobile-driver-tasks.png` | Pass |
| NF7 | Usability: page states | Make the stats request fail, then press Try again | Error message with a retry button; page recovers | "Could not load this page" with Try again; recovered. Evidence: `21-error-state.png` | Pass |
| NF8 | Performance | Postman run of 61 requests | Under 2 seconds each | Average 156 ms, maximum 467 ms | Pass |
| NF9 | Availability | Deployed uptime target of 99% | Measured on the hosted system | Not measured: the system has not been deployed yet | Not run |

## 6. Defects found and fixed during testing

| # | Defect | Fix |
|---|--------|-----|
| 1 | An admin editing a user's email saved it un-normalised, so that user could no longer log in (login normalises the email) | The same email rule is now applied on update |
| 2 | An admin could disable their own account and lock themselves out | Refused with a message |
| 3 | A citizen or a disabled account could be assigned as the driver of a route | The driver must be an active driver account |
| 4 | Deleting a driver left them assigned to routes; deleting a ward left users pointing at it | Routes are unassigned; users' ward is cleared; a ward with complaints cannot be deleted |
| 5 | The overview and Wards pages showed an endless spinner if the request failed | Error state with a retry button on every dashboard page |
| 6 | Server errors returned the internal error message | Replaced by "Server error"; details stay in the server log |
| 7 | Update endpoints (wards, routes, users, complaints) had no validation | Validation and length limits on every write endpoint |
| 8 | The package manager refused to run because of a placeholder in `pnpm-workspace.yaml` | Placeholder replaced with a real value |

## 7. Not yet tested

These need accounts or infrastructure that were not available on the test date:

1. Photo upload against a real Cloudinary account (TC3.7).
2. Email delivery to a real mailbox through a real SMTP provider (TC7.2, TC7.4), and one scheduled 18:00 run (TC7.6).
3. The deployed system on Vercel and Render, including uptime (NF9).

## 8. How to repeat the tests

```bash
pnpm seed          # test data
pnpm dev           # API on :5000, web app on :5173

# API tests: import the collection into Postman and use Run collection, or:
npx newman run docs/postman/Smart-Nagarpalika.postman_collection.json
```

The collection deletes everything it creates in its last folder, so it can be run repeatedly.
