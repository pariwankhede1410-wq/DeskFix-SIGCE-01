# DeskFix • SIGCE campus help desk

**Smt. Indira Gandhi College of Engineering** · Student-built local prototype. Use fictional data. This demo does not connect to college accounts.

![College login page](docs/login.png)

A lab coordinator can lose track of repairs reported in chats and hallway conversations. DeskFix gives the coordinator one searchable queue with the location, priority and status history of each issue.

![Ticket queue with student and example repairs](docs/queue.png)

## Quick start

### Windows x64 portable package

Extract the whole ZIP into a short local path such as D:\DeskFix. Double-click START.cmd. Leave that window open. Chrome or your default browser should open automatically. Otherwise use the exact local URL printed in the window. It normally uses http://127.0.0.1:4000 and changes port when 4000 is busy. Click **Try live demo** for four interactive sample tickets. Each new demo has a private queue separate from registered users. Demo documents expire after about a day. Sign out to end a demo.

The Windows package includes Node, MongoDB, the compiled React app and backend packages. It needs 64-bit Windows on an x86-64 processor with AVX. No npm install or MongoDB service is needed. Close older DeskFix windows before starting. If Windows reports a missing VCRUNTIME140 or MSVCP140 component, the Microsoft Visual C++ redistributable from the MongoDB distribution is in runtime/mongo/vc_redist.x64.exe. The launcher does not run that installer. Windows data is saved under %LOCALAPPDATA%\DeskFixSIGCE\data. No records from older ZIP folders are imported. Press Ctrl+C to stop.

### Full account workflow

Choose **New here? Create account** and create a Student account with a test email and a unique password. No email is sent. After registration you are signed in.

To test staff access, sign out and create another account with a different email. Choose IT staff and paste the registration code shown in the running server window. The code changes each time the server starts. Returning staff use their email and password only. Keep the code out of screenshots and Git.

### Source checkout for GitHub and VS Code

Install Node.js 24 LTS. The first source run requires internet for npm and the MongoDB binary. Use a new folder for source development. The source checkout uses its own database by default.
 
Open the folder containing this README and package.json in VS Code. Use Terminal > New Terminal. These commands work in Windows Command Prompt and PowerShell. Do not run two copies at once.

~~~cmd
npm.cmd ci
npm.cmd start
~~~

For an optional staff queue, run npm.cmd run sample before npm.cmd start. It adds four fictional tickets only to an empty collection. Only staff can see these unassigned tickets. Stop DeskFix before running it. On macOS or Linux use npm in place of npm.cmd.

In the source checkout, mongodb-memory-server-core starts a real MongoDB process bound to loopback. WiredTiger saves records in .deskfix-data inside this project. Keep that folder when moving your local installation. Tests use a separate disposable database. The application works without a Windows MongoDB service.

**Alternative connection.** If the binary download is blocked, install MongoDB Community Server and start its service. Copy .env.example to .env in the project root and run npm.cmd start. For Atlas, replace the URI in .env with your own connection string including a database name. Switching connections selects a different database. Never commit credentials or the local database. Integration tests still require the isolated MongoDB binary. If mongod is already installed you can set MONGOMS_SYSTEM_BINARY in the terminal environment to its full executable path.

**Development.** npm.cmd start builds React and serves it from Express. For live React edits keep that terminal running and run npm.cmd run dev in a second terminal. Open http://localhost:5173. Vite proxies /api requests to Express. Restart the backend after server changes.

## Workflow

1. Students and staff can create issues with a location, category and priority. Students see their own records. Staff see all records. Status starts at Open.
2. Click a counter to filter. Search by issue or location. Sort by priority to see urgent work first.
3. Use Edit for corrections. Staff can change status to In progress or Resolved. Reopen a ticket by choosing Open.
4. Expand History to read changes, post a note, or delete a ticket after confirmation. Reload to see a reply from another user.

[Mobile view with a resolved ticket](docs/history.png)

## Architecture

React 19 and Vite render the interface. Node.js runs Express 5 and the MongoDB driver. One package.json and one port keep the local demo simple.

| File | Responsibility |
| --- | --- |
| client/Auth.jsx | Sign-in, registration, session restoration and logout |
| server/auth.js | Credential checks, staff enrollment, session cookies and ticket ownership |
| client/main.jsx | State, API actions, filters and counters |
| client/TicketForm.jsx | Create and edit form |
| client/Ticket.jsx | Queue row, status control and timeline |
| client/api.js | Fetch requests, errors and empty responses |
| server/start.js | Application startup and shutdown |
| server/database.js | MongoDB connection, index and test isolation |
| server/app.js | HTTP routes, persistence and error handling |
| server/ticket.js | Validation and ticket creation |
| options.js | Shared status and priority choices |

Each MongoDB document includes _id, title, location, priority, category, reporter, ownerId, notes, status, createdAt and history. The createdAt index supports newest-first listing. A single MongoDB update sets status and appends a timestamp. Repeating the current status leaves history unchanged.

| Route | Input or result | Success |
| --- | --- | --- |
| POST /api/auth/register | name, email, password, optional staffKey | 201 |
| POST /api/auth/demo | Create an isolated sample session | 200 |
| POST /api/auth/login | email, password | 200 |
| GET /api/auth/me | Session user or null | 200 |
| POST /api/auth/logout | End session | 204 |
| POST /api/tickets/:id/notes | text, 1–400 trimmed characters | 201 |
| GET /api/tickets | Newest first | 200 |
| POST /api/tickets | title, location, priority, category | 201 |
| PUT /api/tickets/:id | Replace title, location priority and category | 200 |
| PATCH /api/tickets/:id | IT staff update status | 200 |
| DELETE /api/tickets/:id | Remove ticket and history | 204 |

API writes require the X-DeskFix header set to 1 by the client. Unauthenticated ticket requests return 401. Staff-only actions check the session role. A student requesting another student’s ticket receives 404.

Titles accept 3–90 trimmed characters and locations 2–50. Priorities are Low, Medium or High. Invalid input and IDs return 400, missing tickets return 404, oversized bodies return 413 and unexpected database failures return 500.

## Tests and limitations

Run **npm.cmd test**. Three unit tests check normalization, rejected fields and initial history. One integration test exercises the API against a temporary MongoDB database, including password handling, registration, logout, cross-user access, staff permissions, duplicate status updates, edit preservation, invalid IDs and repeated deletion. See [the walkthrough](docs/WALKTHROUGH.md) for manual checks and debugging.

Local demo for small queues. Passwords are hashed with bcryptjs. Session IDs use an HttpOnly, SameSite Strict cookie. Session data is stored in process memory for up to eight hours. Restarting requires signing in again and preserves MongoDB accounts. No email verification, password recovery, live sync or pagination. Searches happen in the browser. Counts cover the complete queue. Status history tracks transitions only. A live demo uses demo_tickets and an additional server-side owner filter, so its temporary IT staff role cannot access enrolled users’ records. Use fictional data and keep the server local. A public source repository is sufficient for code review. Anyone with server console access can enroll staff in this demo. A real deployment needs controlled staff provisioning, HTTPS, secure cookies, a durable session store and verified identities.

## AI development experience

ChatGPT assisted with the initial implementation, tests and documentation. Code0 activities have not yet been recorded. Complete 3–5 activities in the Code0 VS Code extension, replace each pending entry with actual findings and remove unused rows and these instructions before submission. See [the practice prompts](docs/WALKTHROUGH.md).

| Task | How Code0 helped | What I independently verified or changed | Final outcome |
| --- | --- | --- | --- |
| Trace sign-in and logout | Pending | Pending | Pending |
| Check student isolation | Pending | Pending | Pending |
| Test note validation | Pending | Pending | Pending |
| Review category filters | Pending | Pending | Pending |
