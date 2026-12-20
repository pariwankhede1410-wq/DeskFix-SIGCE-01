# DeskFix • Learn it by following one ticket

## Five-minute tour

1. Start the app. Create a Student account with a fictional email. Create “Projector flickers” in “Room 201” with Projector category and High priority. Sign out.
2. Register an IT staff account with a different email. Use the code shown in the running terminal. Choose In progress, open History and add a repair note. Change status to Resolved.
3. Sign out and sign in as the student. Check the timeline and the staff note. Test a category filter and Clear filters. A second student should see an empty queue.
4. Check the Network tab in Chrome DevTools for GET /api/tickets. Do not record credentials or cookie values in a screenshot. Test that opening /api/tickets after signing out returns 401.

## Explain authentication

client/Auth.jsx calls /api/auth/me to restore the session after a reload. Registration hashes the password in server/auth.js. Login compares the submitted password to that stored hash. Express keeps session data on the server and the browser sends an HttpOnly cookie with the session ID. Logout destroys that session. The server scopes student queries to the ID in the session. Only staff can change status. Hiding a control in React alone would leave the API unprotected.

## Know the moving parts

- React renders form fields, counters and ticket rows. State is the data React uses to draw the page. useEffect loads saved tickets when the app opens.
- The form turns named inputs into an object with FormData. save decides between POST for a new issue and PUT for an existing issue. A fresh React key resets the form after a successful save.
- fetch sends JSON to Express. The server trims fields, rejects invalid values and copies only editable fields. The browser cannot choose the initial status or rewrite history.
- MongoDB assigns the ID. Express converts the ID string back into an ObjectId when querying. The returned document replaces the matching item in React state.
- PATCH updates only status. The database filter requires a different status. $set changes the current value and $push appends a time entry in the same write. A repeated status reads the saved document without adding a duplicate.
- DELETE returns 204. The API helper returns immediately because an empty body cannot be parsed as JSON.
- The run function disables save actions while waiting. The catch block displays failures and finally restores the controls.

## Code0 practice

1. Open the folder containing START.cmd in VS Code. Run git init in its terminal if this is a fresh project. Install the extension from https://marketplace.visualstudio.com/items?itemName=frigga.code0 and open CodeZero in the Activity Bar.
2. Sign in to Frigga, verify your email and select your own workspace. Open CodeZero Settings and connect OpenRouter for a free model or choose a supported coding CLI you have configured.
3. In the CodeZero sidebar, open Files and click + to add only this Git checkout. Check the selected organization before sharing a repository graph. Use Code Zero: Show Indexing Status in the Command Palette. Do not share the terminal staff code, database, cookies, real student details, API keys or .env.
4. Open CodeZero chat, select your provider, then use three or four prompts below individually. Review proposed edits. Record what actually happened in the README, including the file, independent check and outcome.

### Four prompts and checks

- “Trace registration, login and logout in client/Auth.jsx and server/auth.js. Which data stays on the server? Explain without editing.” Verify a page reload preserves login and logout removes access.
- “Review server/app.js and test/api.test.js for student ownership. Explain how a second student is prevented from editing or commenting on another ticket. Suggest one assertion to improve the existing tests.” Read the query filters, then run npm.cmd test.
- “Review the existing note length tests and suggest a test for a whitespace-only update. Extend the current test to check that invalid notes leave the note count unchanged. Explain the proposed diff first.” Check the boundary in server/app.js, review the diff and run npm.cmd test.
- “Review client/main.jsx. Help me add a priority filter that works together with category, search and status. Reset it in Clear filters. Explain how to derive results without duplicating state.” Verify the matching count and filters with several tickets, including zero matches. Restart npm.cmd start to rebuild after editing.

## Common problems

- npm not recognized. Install Node.js 24 and reopen VS Code.
- Missing package.json. Open the inner project folder containing START.cmd.
- Port busy. Close the earlier server using Ctrl+C.
- MongoDB download blocked. Follow the alternative connection section in README. Do not disable certificate checks.
- Empty queue. Students see only their own tickets. Staff can also see sample data after npm.cmd run sample on an empty database.
- UI unchanged. Restart npm.cmd start so Vite rebuilds the frontend.

## 60-second demo

“My college IT coordinator receives equipment problems through several channels. DeskFix collects them in a searchable queue.” Create a High ticket. “React sends the form to Express. The server validates it and MongoDB stores it.” Switch to the staff account, change the status twice and expand history. “The status and timeline change in one write.” Refresh, filter and edit the location. “The queue persists after refresh. I tested invalid inputs, edits and repeated status requests.” Show the test output after running it yourself.

## Submission

Finish your genuine Code0 activity table and rerun tests. Check that your screenshot matches any interface changes. From this new project root, run these commands one at a time.

~~~cmd
git init
git status --short --untracked-files=all
git add .
git diff --cached --name-only
~~~

Check the list before committing. Exclude .env, .deskfix-data, node_modules and private files. The public .env.example is safe. Then run the following with YOUR-USERNAME replaced by your GitHub username after creating an empty public DeskFix repository.

~~~cmd
git commit -m "Build campus ticket queue with MongoDB status history and API tests"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/DeskFix.git
git push -u origin main
~~~

Check the repository in a signed-out browser. Share its link and the demo if you recorded one.
