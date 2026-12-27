# QueueShare — Browser-only Demo

A responsive virtual queue website prototype for public-service offices, based on the supplied reference video.

## Run it (no Node.js required)
1. Extract this ZIP.
2. Open the `QueueShare` folder.
3. Double-click `index.html` (or right-click it and choose Open with a browser).

## Demo workflow
- Browse/select an office.
- Choose a service or certificate before generating a token.
- View the digital token and queue status, including people ahead and estimated wait.
- Open My Tokens, Notifications, Profile, and Staff Portal.
- Use the staff controls to call the next person or complete a service.
- Data persists in the browser using localStorage. Other QueueShare tabs in the same browser profile can receive updates.

## Important demo limitation
This is a front-end class-project demo. Queue numbers are sample/demo data. Browser localStorage does not synchronize different devices or different browser profiles. Cross-device live queue updates require a hosted backend/database; this version intentionally does not require Node.js.
