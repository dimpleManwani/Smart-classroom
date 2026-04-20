# Smart Classroom

Smart Classroom is a responsive Angular 17 campus operations platform for academic planning, attendance, fees, payroll, communication, and department workflows.

## Stack

- Angular 17 standalone components
- TypeScript
- Angular Signals
- SCSS
- Local Node.js API for development persistence

## Run Locally

```bash
npm install
npm run api
npm start
```

Frontend:
- `http://127.0.0.1:4200`

Local API:
- `http://127.0.0.1:3000/api`

## Build

Development build:

```bash
npm run build
```

Production build:

```bash
npm run build:prod
```

GitHub Pages build:

```bash
npm run build:github
```

## Deployment Notes

- Development uses `http://127.0.0.1:3000/api`
- Production builds use `/api`
- For full deployment, host the Angular frontend and expose the backend under the same domain at `/api`
- If you deploy only the frontend, the app will still fall back to locally persisted browser data, but shared multi-user data will require the backend

## Firebase Database Setup

The app now supports Firebase Realtime Database through REST without extra Angular packages.

1. Create a Firebase project
2. Enable Realtime Database
3. Copy your database URL
4. Update:

`/Users/sagar/Downloads/smart-classroom/src/environments/environment.ts`

and

`/Users/sagar/Downloads/smart-classroom/src/environments/environment.prod.ts`

Set:

```ts
firebase: {
  enabled: true,
  databaseUrl: 'https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com',
  authEnabled: true,
  apiKey: 'YOUR_FIREBASE_WEB_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com'
}
```

The app will then:
- load campus data from `smart-campus` in Firebase
- save each resource directly to Firebase
- fall back to the local API if Firebase is disabled or unavailable
- attach a Firebase ID token to database requests after login when Auth is enabled

Suggested Firebase structure:

```text
smart-campus/
  teachers
  students
  rooms
  timetable
  attendance
  teacherAttendance
  announcements
  studentPerformance
  fees
  exams
  examResults
  assignments
  assignmentSubmissions
  notifications
  complaints
  libraryBooks
  libraryIssues
  hostelRecords
  transportRecords
  certificateRequests
  events
  placements
  payroll
  lessonPlans
  leaveRequests
  roomAllocations
  accounts
  accessRequests
  roleAccess
  catalog
  permissions
```

## Firebase Auth Setup

This project now supports Firebase Email/Password authentication through the Firebase Identity Toolkit REST API.

1. In Firebase Console, open `Authentication`
2. Enable the `Email/Password` provider
3. Open `Project settings > General`
4. Copy the Web API key
5. Set `authEnabled: true` and paste the API key in:

- [/Users/sagar/Downloads/smart-classroom/src/environments/environment.ts](/Users/sagar/Downloads/smart-classroom/src/environments/environment.ts:1)
- [/Users/sagar/Downloads/smart-classroom/src/environments/environment.prod.ts](/Users/sagar/Downloads/smart-classroom/src/environments/environment.prod.ts:1)

For non-email logins such as roll numbers, the app maps them to internal Firebase auth emails automatically, so student logins can still use roll numbers in the UI.

## Firebase Hosting Deployment

This repo is configured for Firebase Hosting and Realtime Database rules.

Files added:

- [/Users/sagar/Downloads/smart-classroom/firebase.json](/Users/sagar/Downloads/smart-classroom/firebase.json:1)
- [/Users/sagar/Downloads/smart-classroom/.firebaserc](/Users/sagar/Downloads/smart-classroom/.firebaserc:1)
- [/Users/sagar/Downloads/smart-classroom/database.rules.json](/Users/sagar/Downloads/smart-classroom/database.rules.json:1)

Deploy command:

```bash
npm run deploy:firebase
```

Before deploying, log in once with the Firebase CLI:

```bash
npx firebase-tools login
```

## Production Rules

The included rules do three important things:

- block all public reads
- require authentication for campus data reads and writes
- allow public creation of `accessRequests` only as single child records, so the new-user request form can still work without opening the full database

If you want even tighter production control later, the next step is to add role-based rules with custom claims or a dedicated `/security` role map keyed by Firebase UID.

## Features

- Admin, HOD, Teacher, Student, and Parent portals
- Timetable intelligence and conflict checks
- Attendance tracking and analytics
- Fee tracking and finance summaries
- Payroll and approvals
- Announcements and notifications
- Complaints, certificates, library, hostel, and transport views
- AI insights command center

## Production Data

The Firebase deployment is configured to use institution data stored under `smart-campus` in Realtime Database. For long-term production rollout, the next recommended step is replacing any starter accounts with college-managed records and rotating default passwords after first login.
# Smart-classroom
