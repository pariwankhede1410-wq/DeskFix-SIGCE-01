# DeskFix | SIGCE campus IT help desk

DeskFix helps students at **Smt. Indira Gandhi College of Engineering** report equipment problems and follow repairs. A student can describe a flickering screen, specify the lab and PC, and check the technician's reply on the same ticket. IT staff can review the queue, prioritize work and record each status change.

This is a local MERN prototype with its own accounts. Use fictional data. The app has no connection to college systems.

> **Version note** — This README describes the `code0-improvements` branch. The uppercase duplicate-registration check and priority dropdown were added after the original submission. The original screenshots show the earlier interface.

![DeskFix sign-in screen](docs/login.png)

## Run from source

Install Git and Node.js 24 with npm. The first run needs internet access for packages and the local MongoDB binary. From a checkout of the version you want to review, open a terminal in the folder containing `package.json`. On Windows, run these commands one at a time.

```powershell
npm.cmd ci
npm.cmd start
```

On macOS or Linux use `npm` in place of `npm.cmd`. The start script builds React with Vite, then starts Express. Open the address printed by the server, usually [http://127.0.0.1:4000](http://127.0.0.1:4000). Keep the terminal open. Press **Ctrl+C** to stop.

**For live React edits**, keep Express on port 4000 and run `npm.cmd run dev` in a second terminal. Open [http://localhost:5173](http://localhost:5173). Vite forwards API requests to port 4000. Restart the server after backend edits.

**For the separate Windows portable package**, extract the entire ZIP and open `START.cmd`. This edition uses bundled Node.js, MongoDB and a prebuilt `dist` folder. It stores data under `%LOCALAPPDATA%\DeskFixSIGCE\data`. To preview frontend source edits, rebuild the frontend first. The GitHub checkout uses the setup above.

## Try a repair workflow

Select **Try live demo** on the sign-in page. Each demo opens a separate staff queue with four fictional tickets. It leaves registered users' tickets untouched.

1. Choose **High** in the priority dropdown beside the category filter. Two tickets should remain.
2. Click the **Open** status card. Only the Wi-Fi issue should remain.
3. Choose **Printing** as the category. The queue should be empty. Click **Clear filters** to bring back all four tickets.
4. Change a ticket to **In progress**, expand its history, add a repair note and choose **Resolved**. Check that both changes appear in order.

The count beside **Tickets** follows the filters. The status cards count all tickets available to the signed-in user. Search matches the issue or location. Sorting by priority puts urgent tickets first.

![Staff queue and repair controls](docs/queue.png)

### Student and staff accounts

- **Student** — Choose **New here? Create account** with a fictional email and a unique test password. Create a ticket with an issue, location, category and priority. Students can view, edit, annotate and delete their own tickets.
- **IT staff** — Sign out and register with a different email. Choose **IT staff** and enter the temporary registration code from the running server terminal. Staff can see all regular tickets and change their status. The code changes on restart. Keep it out of screenshots and source control.
- **Follow-up** — Sign back in as the student to check the timeline and staff notes. Refresh to see another user's latest changes. [View the mobile ticket history](docs/history.png).

## Architecture

React 19 renders the interface. The browser sends JSON to Express 5 running on Node.js. Express checks the session and validates input before the MongoDB Node.js driver reads or writes records.

| Files | Responsibility |
| --- | --- |
| `client/Auth.jsx`, `client/api.js` | Registration, sign-in, session restoration, requests and API errors |
| `client/main.jsx`, `options.js` | Dashboard state, shared choices, search, filters and sorting |
| `client/TicketForm.jsx`, `client/Ticket.jsx` | Ticket form, status controls, notes and timeline |
| `server/start.js`, `server/database.js` | Startup, shutdown, database connections and indexes |
| `server/auth.js` | Password hashing with bcryptjs, sessions, staff registration and owner restrictions |
| `server/app.js`, `server/ticket.js` | HTTP endpoints, validation, database writes and error responses |

### Data storage

By default, `mongodb-memory-server-core` starts a real local MongoDB process. The source checkout keeps its data in `.deskfix-data`. To use an existing MongoDB instance, copy `.env.example` to `.env` and set `MONGODB_URI` with a database name. Keep credentials and database files out of Git.

The `users` collection has a unique index on normalized email addresses. Each document in `tickets` holds the reporter, owner ID, issue, location, category, priority, creation time, status, history and notes. A single update changes the status and appends a history entry. Selecting the same status again leaves history unchanged. Demo tickets live in `demo_tickets` and expire after roughly a day.

### API reference

The React client includes `X-DeskFix: 1` on write requests. Ticket endpoints require a signed-in session.

| Method and path | Purpose | Success |
| --- | --- | --- |
| `POST /api/auth/register` | Create a student or staff account | 201 |
| `POST /api/auth/login` | Sign in | 200 |
| `POST /api/auth/demo` | Start a private practice queue | 200 |
| `GET /api/auth/me` | Get the current user or null | 200 |
| `POST /api/auth/logout` | End the session | 204 |
| `GET /api/tickets` | List accessible tickets, newest first | 200 |
| `POST /api/tickets` | Create an open ticket | 201 |
| `PUT /api/tickets/:id` | Edit issue, location, category and priority | 200 |
| `PATCH /api/tickets/:id` | Change status as IT staff | 200 |
| `POST /api/tickets/:id/notes` | Add a note | 201 |
| `DELETE /api/tickets/:id` | Delete a ticket and its history | 204 |

The server trims input and checks issue length (3–90 characters), location (2–50), notes (1–400), category and priority. Invalid fields return 400. Missing authentication returns 401. A student trying to change status receives 403. A ticket outside the user's scope returns 404 on edit, note or delete. Duplicate registration returns 409.

## Testing

Run `npm.cmd test` from a source checkout or `.\RUN-TESTS.cmd` in the Windows portable package. The integration test starts a disposable MongoDB instance. It requires a local binary or a successful first download even if the app uses another database. If needed, set `MONGOMS_SYSTEM_BINARY` to the installed `mongod` executable.

| Test file | What it verifies |
| --- | --- |
| `test/fields.test.js` | Three unit tests cover trimming, excluding unexpected fields, rejecting invalid values and creating the first history entry. |
| `test/api.test.js` | One integration test covers multiple requests, including registration, ownership, staff actions, history, notes and deletion. |

The Windows run after the uppercase registration change reported **4 passed, 0 failed, 0 skipped**. The extra assertion belongs to the existing integration test. The browser checks below are separate from those four tests. See the [walkthrough](docs/WALKTHROUGH.md) for the account workflow.

## AI development experience

ChatGPT assisted with the initial implementation, tests and documentation. I used the [Code0 extension for VS Code](https://marketplace.visualstudio.com/items?itemName=frigga.code0) to review the project and work on the following tasks. The last three entries describe follow-up work after submission.

| Activity | How Code0 helped | My checks and the outcome |
| --- | --- | --- |
| Understand sign-in | Traced the React sign-in screen, session handling and dashboard state. | I opened my student dashboard and saw my own ticket. The review identified the session lookup in `client/Auth.jsx` and the server's session checks in `server/auth.js`. |
| Review access rules | Explained how the server restricts student queries and separates demo data. | I ran the API test. It checks that a second student sees an empty queue, cannot edit another student's ticket and cannot change status. The test passed. |
| Check duplicate registrations | Added a request using the registered student's email in uppercase. | I inspected the one-line Git diff and ran the Windows test suite. The API returned the expected 409 conflict and all four tests passed. |
| Add a priority filter | Added dropdown state, combined filtering and reset behavior in `client/main.jsx`. | I checked the Git diff and opened the rebuilt dashboard. The new control appeared next to Category and the existing Medium ticket appeared under All Priorities. |
| Review form feedback | Suggested clearer validation messages and a summary of multiple errors. | This was a review only. The recommendations remain open. The browser check below helped identify a specific message to improve. |

**Additional browser checks by ChatGPT** — A separate Chromium run on the rebuilt frontend confirmed the four-ticket demo sequence above. Pressing Tab moved focus from Category to Priority and then to Search. Submitting the empty form focused the Issue field. Entering three spaces for the issue with a valid location produced a combined validation message mentioning several fields. A useful next change would be to identify the blank issue directly. These checks cover a few interactions and do not establish full accessibility compliance.

## Known limitations

- Sessions use an HttpOnly, SameSite Strict cookie and in-memory storage. Restarting the server signs users out while MongoDB retains registered accounts.
- The local demo has no email verification or password recovery. A public deployment would need controlled staff enrollment, HTTPS, secure cookies and persistent sessions.
- The browser filters the entire accessible queue. Large deployments would need server-side filtering and pagination. Updates from other users require a refresh.
