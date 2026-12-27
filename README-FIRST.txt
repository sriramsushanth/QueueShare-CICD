QUEUESHARE — NO-FIREBASE LOGIN DEMO
==================================

This version adds a browser-only demo login and sign-up flow. Firebase, Google Console,
API keys, and a backend setup are NOT required.

HOW TO RUN
----------
1. Open this QueueShare_NoFirebase folder in VS Code.
2. Open index.html with Live Server (recommended), OR double-click index.html.
3. The login screen appears first.
4. Choose "Create an account", enter your name, email and password (minimum 6 characters).
5. After signup, the existing QueueShare dashboard opens.
6. Use Log out, then sign in with the same email and password.

FILES
-----
index.html      Login screen plus the existing QueueShare dashboard.
styles.css      Existing design plus login styles.
app.js          Existing QueueShare dashboard functionality.
local-auth.js   New browser-only demo login/sign-up/logout logic.
README.md       Original project readme.

IMPORTANT LIMITATIONS
---------------------
- This is only a classroom/demo login. It is NOT secure production authentication.
- Demo accounts are stored in this browser's localStorage. They do not sync across devices
  or browsers, and clearing browser data can remove them.
- Password reset emails and email verification are not available without a backend service.
- QueueShare's existing tokens, notices and profile data remain browser-local demo data.
- Do not use this version for real citizens' personal information or real services.
- For real secure accounts, use Firebase Authentication or another trusted backend.

The original uploaded QueueShare.zip is not modified.
