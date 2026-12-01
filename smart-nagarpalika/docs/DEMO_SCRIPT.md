# Demo Script for the Viva

Length: about 8 minutes. Three browser windows make the demo smooth: one per role.

## Before the viva

1. `pnpm dev` is running; `http://localhost:5173` opens.
2. Three windows are signed in (use one normal window, one incognito window and a second browser):
   - Admin: `admin@nagarpalika.test` / `Admin@12345`
   - Driver: `driver@nagarpalika.test` / `Driver@12345`
   - Citizen: `citizen@nagarpalika.test` / `Citizen@12345`
3. The sample route "Bazaar Morning Run" collects on **Sunday and Wednesday**. If the viva is on another day, edit the route as admin beforehand and add today's weekday, otherwise no task can be generated for today.
4. As admin, open **Tasks** and delete today's task if one exists, so you can generate it live.
5. Delete old test complaints so the list is clean.
6. Postman is open with the collection imported.
7. Have MongoDB Atlas open on the `tasks` collection.

## The demo

### 1. Introduction (30 seconds)

> "Smart Nagarpalika is a MERN web application for ward and route-wise waste collection. It has three roles. Citizens see when their street is collected and report missed pickups. Drivers record each street block they finish. Administrators manage wards, routes and drivers and see what was collected."

Show the landing page.

### 2. Administrator sets up collection (2 minutes) - FR1, FR2, FR8

1. **Overview**: "These figures come from one stats endpoint: users by role, wards, routes, open complaints, and today's task completion."
2. **Wards**: show the three wards.
3. **Routes**: open the edit dialog for "Bazaar Morning Run". Point at the streets, collection days, waste type, vehicle and the assigned driver. "Each street becomes a block the driver ticks."
4. **Tasks**: press **Generate tasks**. "The system creates one task for every route scheduled today, with one block per street. If I press it again nothing is duplicated."

### 3. Driver logs completion (1.5 minutes) - FR5

1. Switch to the driver window. Point out the shorter menu: "A driver only sees their own routes and tasks. That is enforced on the server, not just hidden in the menu."
2. **Today's tasks**: tick "Main Road", then "Chandani Chowk". The progress bar moves and the time is recorded.
3. Switch to the admin window, refresh **Tasks**: two green blocks, 67%. Open **Overview**: "Task completion today" shows 67%.

### 4. Citizen checks the schedule and reports a problem (2 minutes) - FR3, FR4, FR7

1. Switch to the citizen window. **Overview**: "This card is the in-app reminder: collections in my ward today and tomorrow."
2. **Schedule**: "My ward is preselected. I see the days, the waste type and the streets."
3. **My complaints** > **New complaint**: title "Garbage not collected on Temple Lane", a short description, attach a photo if Cloudinary is configured. Save. Status is **Pending**.
4. Switch to admin > **Complaints**: show the filters for status, ward and date. Open the complaint, set **In Progress**, add the note "A truck has been sent", save.
5. "At this moment the citizen is emailed. The email is sent after the response, so the admin does not wait for it." Show the email if SMTP is configured.
6. Switch to citizen, refresh: status is **In Progress** with the office note, and the edit and cancel buttons are gone. "Once the office has started, the citizen can no longer change the report."

### 5. Security and API testing (1.5 minutes) - FR1 and non-functional requirements

1. In the citizen window, type `/dashboard/users` in the address bar: redirected back.
2. Postman: run "Create ward (citizen is forbidden)" and show **403**. Run "Login with NoSQL operators" and show **422**.
3. "Passwords are hashed with bcrypt, tokens are JWTs, login is rate limited, every input has a length limit, and request bodies are sanitised against NoSQL injection."
4. Show the Collection Runner result: 61 requests, all passing.
5. Atlas: open the `tasks` collection and show the `blocks` array with `completed` and `completedAt`.

### 6. Close (30 seconds)

> "The five MVP features from the proposal are working: authentication with roles, ward and route management, the citizen complaint portal, the schedule viewer and driver task logging, plus filtering, notifications and the admin dashboard. Next steps are charts on the dashboard, an alert for routes not completed by the end of the day, and deployment on Vercel and Render."

## Likely questions

| Question | Short answer |
|----------|--------------|
| How is role-based access enforced? | Two Express middlewares. `protect` verifies the JWT and loads the user; `authorize('admin')` checks the role. The React routes only hide what the API would reject anyway. |
| Why is the task date stored as text like `2026-10-04`? | A collection day is a calendar day in Nepal. Storing the local date avoids a task moving to the wrong day when the server runs in another timezone. `APP_TIMEZONE` is `Asia/Kathmandu`. |
| How do you stop two tasks for the same route on the same day? | A unique index on `route` + `date`, and the generate endpoint skips routes that already have one. |
| Why copy the street names into the task instead of linking to the route? | The task is a record of that day. If the admin edits the route later, past records must not change. |
| What if the email server is down? | The email is sent after the response and its errors are caught and logged, so the request still succeeds. With no SMTP settings the server logs a warning and carries on. |
| Where are photos stored? | On Cloudinary. The complaint stores the URL and the image id; the image is deleted when it is replaced or when the complaint is deleted. Hosts like Render have no permanent disk. |
| How do you prevent NoSQL injection? | `express-validator` checks every field's type, and `express-mongo-sanitize` strips keys beginning with `$`. A login with `{"$ne": null}` returns 422. |
| How are passwords stored? | bcrypt with cost factor 10, in a Mongoose pre-save hook. The field is excluded from queries by default and removed from JSON responses. |
| What does a token contain and how long does it last? | Only the user id, signed with `JWT_SECRET`, valid for 7 days. A disabled account is rejected even with a valid token because the user is reloaded on every request. |
| What is not finished? | Charts and an uncollected-route alert on the dashboard (FR8 is partly met), real-mailbox and real-Cloudinary testing, and deployment. See section 7 of the testing document. |
| How was it tested? | A Postman collection of 61 requests covering every endpoint and role, plus browser tests of each page. Results are in the testing section. |
