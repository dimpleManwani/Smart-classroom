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

## Features

- Admin, HOD, Teacher, Student, and Parent portals
- Timetable intelligence and conflict checks
- Attendance tracking and analytics
- Fee tracking and finance summaries
- Payroll and approvals
- Announcements and notifications
- Complaints, certificates, library, hostel, and transport views
- AI insights command center

## Seed Access

The local development API starts with seeded campus accounts so the system can be tested immediately. For production use, replace those accounts with institution-managed records in the backend data source.
