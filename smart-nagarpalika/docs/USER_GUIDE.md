# User Guide

Smart Nagarpalika is a web application for ward and route-wise waste collection. It has three kinds of users: **citizens**, **drivers** and **administrators**. Each sees a different menu after signing in.

Screenshots referred to below are in `docs/screenshots/`.

## 1. Getting started

### 1.1 Create an account (citizens)

1. Open the website and choose **Register**.
2. Enter your full name, email, phone and a password of at least 6 characters.
3. Choose your **ward** and type your **tole / street**. These decide which schedule and reminders you see.
4. Press **Create account**. You are signed in and taken to your dashboard.

Driver and administrator accounts are created by an administrator, not through the register page.

Screenshot: `02-register.png`

### 1.2 Sign in and sign out

1. Choose **Sign in**, enter your email and password, and press **Sign in**.
2. To leave, press **Sign out** at the bottom of the menu (the arrow icon at the top right on a phone).

After 10 failed sign-in attempts the system blocks further attempts from that connection for 15 minutes.

Screenshots: `03-login.png`, `04-login-invalid.png`

### 1.3 Your profile

Every user has a **Profile** page.

- **Your details**: change your name and phone. Citizens can also change their ward and tole. Press **Save changes**.
- **Change password**: enter your current password, then the new password twice, and press **Change password**.

Your email address and role cannot be changed here; ask an administrator.

Screenshot: `10-profile.png`

## 2. Citizens

### 2.1 Overview and pickup reminders

The overview shows a **Pickup reminders** card listing collections in your ward today and tomorrow, with the route, start time, streets and waste type. Below it are the counts of your complaints by status.

If the card asks you to choose a ward, set it on the Profile page.

When email is set up by the municipality, you also receive an email the evening before a collection in your ward.

Screenshot: `05-citizen-overview.png`

### 2.2 See the collection schedule

1. Open **Schedule**. Your own ward is selected.
2. Each card is one route: collection days, waste type (organic, dry or mixed), streets, start time and vehicle.
3. Use the ward list to look at another ward, or choose **All wards**.

Screenshot: `06-citizen-schedule.png`

### 2.3 Report a problem

1. Open **My complaints** and press **New complaint**.
2. Enter a title and a description. Check the ward and tole.
3. Optionally attach a photo (JPG, PNG or WEBP, up to 3 MB).
4. Press **Save**. The complaint appears in the list with the status **Pending**.

Screenshots: `08-citizen-new-complaint.png`, `09-citizen-complaints.png`

### 2.4 Follow, edit or cancel a complaint

- The **Status** column shows **Pending**, **In Progress** or **Resolved**. A note from the office appears under the complaint.
- You receive an email when the office changes the status.
- While a complaint is **Pending** you can edit it (pencil icon) or cancel it (bin icon). Once the office has started work on it, it can no longer be changed.
- Use the status list above the table to show only one status.

## 3. Drivers

### 3.1 Overview

Shows how many routes are assigned to you, your progress today as a percentage, and the days each route runs.

Screenshot: `22-driver-overview.png`

### 3.2 Today's tasks

1. Open **Today's tasks**. There is one card for each of your routes scheduled today.
2. Each street on the route is a **block**. Tick the box when you finish collecting that block. The time is recorded and the progress bar moves.
3. Ticked by mistake? Untick the box.
4. When every block is ticked the card shows **Completed**.

If the page says there are no tasks today, the office has not generated them yet.

Screenshots: `23-driver-tasks.png`, `25-mobile-driver-tasks.png` (phone)

### 3.3 My routes

Lists the routes assigned to you with their ward, days, streets, start time and vehicle.

Screenshot: `24-driver-routes.png`

## 4. Administrators

### 4.1 Overview

Shows total users by role, wards, routes, open and resolved complaints, **Task completion today**, and a table of complaints per ward.

**Send pickup reminders** emails every citizen whose ward is collected tomorrow. The same emails go out automatically every day at 18:00.

Screenshot: `11-admin-overview.png`

### 4.2 Users

- **Add user**: create an administrator, driver or citizen account.
- Pencil icon: edit name, email, phone, role, or set a new password. Set **Status** to **Disabled** to block an account without deleting it.
- Bin icon: delete the account. You cannot delete or disable your own account.
- Search by name or email, or filter by role.

Screenshots: `12-admin-users.png`, `13-admin-users-empty.png`

### 4.3 Wards

Add, edit and delete wards. A ward that still has routes or complaints cannot be deleted.

Screenshot: `14-admin-wards.png`

### 4.4 Routes

1. Press **Add route**.
2. Enter the route name, ward and waste type.
3. Type the streets or toles separated by commas. Each one becomes a block the driver ticks.
4. Choose the collection days, start time and vehicle, and assign a driver.
5. Press **Save**.

Use the ward list above the table to filter routes by ward.

Screenshots: `15-admin-routes.png`, `16-admin-route-edit.png`

### 4.5 Tasks

1. Open **Tasks**. Today's date is selected; pick another date to look at a different day.
2. Press **Generate tasks**. A task is created for each route scheduled on that weekday. Routes with no driver or no streets are skipped, and a message says why.
3. The table shows each route's driver, a progress bar, the blocks (green when done) and a status of **Not started**, **In progress** or **Completed**.
4. The bin icon deletes a task, for example if it was generated for the wrong day.

Screenshot: `17-admin-tasks.png`

### 4.6 Complaints

1. Open **Complaints** to see every resident's report with its photo, ward and status.
2. Filter by **status**, **ward** and **date filed**. **Clear filters** resets them.
3. Press the pencil icon, choose the new status, add a note to the resident and press **Save**. The resident is emailed.
4. The bin icon deletes a complaint and its photo.

Screenshots: `18-admin-complaints.png`, `19-admin-complaint-update.png`, `20-admin-complaints-filtered.png`

## 5. Messages you may see

| Message | Meaning | What to do |
|---------|---------|------------|
| Could not load this page | The server did not answer | Press **Try again**; check your connection |
| Invalid email or password | Sign-in details are wrong | Retype them, or ask an administrator to reset the password |
| Too many failed attempts | Sign-in is blocked for 15 minutes | Wait, then try again |
| Only pending complaints can be edited | The office has already started on it | File a new complaint if something changed |
| Only JPG, PNG or WEBP images are allowed | The photo is in another format | Convert it or take a new photo |
| The photo must be 3 MB or smaller | The photo is too large | Use a smaller photo |
| Photo uploads are not available | Photo storage is not set up on the server | Submit without a photo and tell the administrator |
| Email is not configured on the server | Reminders cannot be emailed | The administrator must add the mail settings |

Screenshot: `21-error-state.png`

## 6. Screenshots checklist

### Already captured (in `docs/screenshots/`)

| # | File | Shows | Report section |
|---|------|-------|----------------|
| 1 | `01-landing.png` | Landing page | Introduction |
| 2 | `02-register.png` | Registration form | FR1 |
| 3 | `03-login.png` | Sign-in form | FR1 |
| 4 | `04-login-invalid.png` | Wrong password message | FR1 |
| 5 | `05-citizen-overview.png` | Citizen overview with pickup reminder | FR7 |
| 6 | `06-citizen-schedule.png` | Ward schedule | FR4 |
| 7 | `07-citizen-complaints-empty.png` | Empty state | Usability |
| 8 | `08-citizen-new-complaint.png` | New complaint form | FR3 |
| 9 | `09-citizen-complaints.png` | Complaint listed as Pending | FR3 |
| 10 | `10-profile.png` | Profile page | FR1 |
| 11 | `11-admin-overview.png` | Admin dashboard | FR8 |
| 12 | `12-admin-users.png` | User management | FR1 |
| 13 | `13-admin-users-empty.png` | Search with no results | FR6 |
| 14 | `14-admin-wards.png` | Ward management | FR2 |
| 15 | `15-admin-routes.png` | Route list | FR2 |
| 16 | `16-admin-route-edit.png` | Route form | FR2 |
| 17 | `17-admin-tasks.png` | Task completion per route | FR5 |
| 18 | `18-admin-complaints.png` | Complaint list for admin | FR3 |
| 19 | `19-admin-complaint-update.png` | Changing status and note | FR3 |
| 20 | `20-admin-complaints-filtered.png` | Filter by status | FR6 |
| 21 | `21-error-state.png` | Error state with retry | Usability |
| 22 | `22-driver-overview.png` | Driver overview | FR5 |
| 23 | `23-driver-tasks.png` | Block checklist and progress bar | FR5 |
| 24 | `24-driver-routes.png` | Driver's routes | FR5 |
| 25 | `25-mobile-driver-tasks.png` | Phone layout | Usability |

### Still to capture yourself

| # | Screenshot | How to get it | Done |
|---|------------|---------------|------|
| 1 | Complaint with a photo thumbnail | Add Cloudinary keys to `backend/.env`, file a complaint with a photo | ☐ |
| 2 | The photo in the Cloudinary media library | Cloudinary > Media Library > `smart-nagarpalika/complaints` | ☐ |
| 3 | Complaint status email in an inbox | Add SMTP settings, register a citizen with your own email, change their complaint's status | ☐ |
| 4 | Pickup reminder email in an inbox | Press **Send pickup reminders** the day before a collection day | ☐ |
| 5 | A task at 100% with the **Completed** badge | Tick all three blocks as the driver | ☐ |
| 6 | Admin overview at 100% task completion | After number 5, open the admin overview | ☐ |
| 7 | Complaints filtered by ward and by date | Use the ward list and date box on the admin Complaints page | ☐ |
| 8 | Postman Collection Runner results | Import the collection, **Run collection** | ☐ |
| 9 | One Postman request with its body and response | For example "Mark a block completed (driver)" | ☐ |
| 10 | A 403 response in Postman | For example "Create ward (citizen is forbidden)" | ☐ |
| 11 | `users` collection in Atlas showing a hashed password | Atlas > Browse Collections > `users` | ☐ |
| 12 | `tasks` collection in Atlas showing `blocks` | Atlas > Browse Collections > `tasks` | ☐ |
| 13 | Rate limit message after repeated wrong passwords | Enter a wrong password 11 times | ☐ |
| 14 | Deployed site on its Vercel address | After deployment | ☐ |
| 15 | Render dashboard showing the live API and `/api/health` | After deployment | ☐ |
