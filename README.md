# 🎓 Smart Classroom & Timetable Scheduler

A full-featured Angular 17 application for managing classrooms, timetables, students, teachers, attendance, salary, and announcements.

---

## 📦 Tech Stack

- **Framework**: Angular 17 (Standalone Components)
- **Language**: TypeScript 5.2
- **State**: Angular Signals
- **Routing**: Angular Router (Lazy Loading)
- **Styling**: SCSS with CSS Variables
- **Forms**: Angular Reactive / Template-Driven Forms

---

## 🚀 Setup & Run

### Prerequisites
- Node.js >= 18
- npm >= 9

### Steps

```bash
# 1. Navigate to project folder
cd smart-classroom

# 2. Install dependencies
npm install

# 3. Start development server
npm start

# 4. Open in browser
# http://localhost:4200
```

---

## 🔐 Login Credentials

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| HOD     | hod@gmail.com          | 1234        |
| Teacher | anjali@school.com      | teacher123  |
| Student | MCA2024001             | MCA2024001  |

> For other teachers: use their email from the teacher list with password `teacher123`
> For students: use their Roll Number as both email and password

---

## 👥 Roles & Features

### 🏫 HOD (Head of Department)
- **Dashboard** — Stats overview, pending alerts, class distribution
- **Admissions** — Approve/reject student & teacher registrations
- **Students** — View, search, filter by class/section/session, add students manually
- **Teachers** — View, add teachers, edit salaries (full-time / part-time)
- **Timetable** — Create timetable entries (pending HOD approval), grid view by class/section
- **Classrooms** — Add rooms, view allocation log, approve/reject room requests
- **Attendance** — Overview of attendance records teacher-wise with rates
- **Salary & Payroll** — View teacher earnings, per-period salary calculation, approve submissions
- **Announcements** — Post to all / teachers / students / specific class
- **Permissions** — Toggle on/off teacher & student access rights

### 👨‍🏫 Teacher
- **Dashboard** — Today's classes, today's earning, salary summary
- **My Timetable** — Visual grid view of their assigned periods
- **Take Attendance** — Select class, mark each student P/A, submit (auto-creates salary entry)
- **Attendance Report** — Subject-wise attendance rates per student
- **Room Allocation** — Request rooms for classes (requires HOD approval)
- **My Salary** — View daily rate, today's earning progress bar, salary log
- **Announcements** — Post to class or view HOD announcements
- **My Profile** — View personal details

### 👨‍🎓 Student
- **Dashboard** — Attendance stats, today's schedule, teacher info, recent announcements
- **My Timetable** — Visual timetable grid for their class
- **My Attendance** — Overall rate, subject-wise breakdown, full record log
- **Announcements** — View announcements targeted to them
- **My Profile** — View personal info and attendance summary

---

## 🏗️ Project Structure

```
src/
├── app/
│   ├── auth/
│   │   └── login.component.ts
│   ├── hod/
│   │   ├── hod-layout.component.ts       ← Sidebar + topbar shell
│   │   ├── hod-dashboard.component.ts
│   │   ├── admissions.component.ts
│   │   ├── students.component.ts
│   │   ├── teachers.component.ts
│   │   ├── timetable.component.ts
│   │   ├── rooms.component.ts
│   │   ├── attendance.component.ts
│   │   ├── salary.component.ts
│   │   ├── announcements.component.ts
│   │   └── permissions.component.ts
│   ├── teacher/
│   │   ├── teacher-layout.component.ts
│   │   ├── teacher-dashboard.component.ts
│   │   ├── teacher-timetable.component.ts
│   │   ├── take-attendance.component.ts
│   │   ├── att-report.component.ts
│   │   ├── teacher-rooms.component.ts
│   │   ├── teacher-salary.component.ts
│   │   ├── teacher-announcements.component.ts
│   │   └── teacher-profile.component.ts
│   ├── student/
│   │   ├── student-layout.component.ts
│   │   ├── student-dashboard.component.ts
│   │   ├── student-timetable.component.ts
│   │   ├── student-attendance.component.ts
│   │   ├── student-announcements.component.ts
│   │   └── student-profile.component.ts
│   └── shared/
│       ├── models/
│       │   └── models.ts                 ← All TypeScript interfaces
│       ├── services/
│       │   ├── auth.service.ts           ← Login / logout / currentUser
│       │   └── data.service.ts           ← All data + business logic (Signals)
│       ├── guards/
│       │   └── auth.guard.ts
│       └── components/
│           └── timetable-grid.component.ts ← Reusable timetable grid
├── styles.scss                            ← Global dark-theme styles
└── index.html
```

---

## 🎨 Design

- **Dark theme** with CSS variables throughout
- **Sora** font for UI, **JetBrains Mono** for codes/numbers
- Role-colored sidebars: HOD (red), Teacher (teal), Student (green)
- Fully responsive — collapses sidebar on mobile

---

## 📝 Key Design Decisions

| Feature | Implementation |
|---------|---------------|
| State management | Angular Signals (no NgRx needed) |
| Data persistence | In-memory (add localStorage or API calls to persist) |
| Auth | Simple signal-based, no JWT (add as needed) |
| Lazy loading | All routes lazy-loaded for performance |
| Standalone components | No NgModules — Angular 17 best practice |

---

## 🔧 Extending the App

### Add API Backend
Replace `DataService` signal arrays with HTTP calls:
```typescript
// Instead of:
teachers = signal<Teacher[]>([...]);

// Use:
teachers = signal<Teacher[]>([]);
constructor(private http: HttpClient) {
  this.http.get<Teacher[]>('/api/teachers').subscribe(t => this.teachers.set(t));
}
```

### Add Persistent Auth
Replace `AuthService` login with JWT-based HTTP call and store token in `localStorage`.

### Add More Classes/Sessions
Update `CLASSES` and `SESSIONS` arrays in `data.service.ts`.

---

## 📄 License
MIT — Free to use and modify.
