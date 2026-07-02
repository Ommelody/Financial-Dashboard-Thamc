# Financial BI Dashboard — ศูนย์การแพทย์ธรรมศาสตร์

Static site: open `index.html` (or `Financial Dashboard.dc.html` directly) in any browser, or deploy the whole folder to GitHub Pages.

## Files
- `index.html` — redirects to the dashboard (so GitHub Pages has a root page).
- `Financial Dashboard.dc.html` — the dashboard app.
- `Data Import Guide.dc.html` — printable Excel-import manual (linked from the dashboard's "นำเข้าข้อมูล" tab).
- `Financial Statement Report.dc.html` — printable standard-format financial statement (linked from the dashboard's top bar).
- `financial-data.js` — the validated figures extracted from the audited source workbook (Income Statement + schedules).
- `firebase-config.js` — connects the dashboard's "Data Import" feature to Firebase Firestore so imported Excel data persists across sessions/devices instead of living only in browser memory.
- `doc-page.js` / `support.js` — runtime components the pages depend on.
- `firestore.rules` — suggested Firestore security rules (see below).

## Deploy to GitHub Pages
1. Create a new GitHub repo and push everything in this folder to its root (or to a `/docs` folder — either works).
2. Repo → Settings → Pages → Source: deploy from branch → pick the branch/folder you pushed to → Save.
3. Your dashboard will be live at `https://<username>.github.io/<repo>/` within a minute or two.

## Firebase setup (one-time)
The dashboard is already wired to this Firebase project:
- Project: `financial-statements-90e19`

You still need to turn on Firestore and set its rules:
1. Go to the [Firebase Console](https://console.firebase.google.com/) → your project → **Build → Firestore Database → Create database** (choose *production mode*, any region).
2. Go to the **Rules** tab and paste in the contents of `firestore.rules` from this folder, then **Publish**.
3. Reload the dashboard — the "นำเข้าข้อมูล" (Data Import) tab will show a green "☁ เชื่อมต่อ Firebase แล้ว" badge once it can reach Firestore. If it instead shows a red offline badge, double check the rules were published and that Firestore is enabled.

### Security note
This app has no login screen, so the rules in `firestore.rules` allow anyone with the deployed link to read/write the imported data. That's acceptable for an internal or demo deployment. If you plan to share the dashboard publicly, ask to have Firebase Anonymous Auth added and the rules tightened to `allow read, write: if request.auth != null;`.

## What's stored in Firestore
Only the **user-imported Excel data** (Trial Balance, Income Statement, Balance Sheet, Cash Flow, Notes — uploaded via the "นำเข้าข้อมูล" tab) is saved to Firestore, in a collection called `imports` (one document per statement type). The audited source figures in `financial-data.js` are static and ship with the code, not stored in the database.

**Scale note:** each statement type is saved as a single Firestore document (1 MiB limit). This comfortably fits a monthly-summary import (a few rows) or a Trial Balance with up to a few thousand accounts. If you need to import hundreds of thousands of Trial Balance rows, this simple structure will need to be split into a subcollection (one Firestore document per account row) — let us know if you want that upgrade.
