// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },

  { path: 'admin', canActivate: [authGuard], data: { role: 'admin' },
    loadComponent: () => import('./admin/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./admin/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'users', loadComponent: () => import('./admin/users.component').then(m => m.UsersComponent) },
      { path: 'roles', loadComponent: () => import('./admin/roles.component').then(m => m.RolesComponent) },
      { path: 'finance', loadComponent: () => import('./admin/admin-finance.component').then(m => m.AdminFinanceComponent) },
      { path: 'operations', loadComponent: () => import('./admin/campus-operations.component').then(m => m.CampusOperationsComponent) },
      { path: 'notifications', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'notifications' } },
      { path: 'complaints', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'complaints' } },
      { path: 'library', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'library' } },
      { path: 'hostel', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'hostel' } },
      { path: 'transport', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'transport' } },
      { path: 'certificates', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'certificates' } },
      { path: 'events', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'events' } },
      { path: 'placements', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'placements' } },
      { path: 'ai', loadComponent: () => import('./shared/components/ai-command-center.component').then(m => m.AiCommandCenterComponent) },
      { path: 'structure', loadComponent: () => import('./admin/structure.component').then(m => m.StructureComponent) },
      { path: 'settings', loadComponent: () => import('./admin/settings.component').then(m => m.SettingsComponent) },
      { path: 'audit', loadComponent: () => import('./shared/components/campus-ops-board.component').then(m => m.CampusOpsBoardComponent), data: { moduleKey: 'audit' } },
      { path: 'backup', loadComponent: () => import('./admin/backup.component').then(m => m.BackupComponent) },
    ]
  },

  // HOD routes
  { path: 'hod', canActivate: [authGuard], data: { role: 'hod' },
    loadComponent: () => import('./hod/hod-layout.component').then(m => m.HodLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',    loadComponent: () => import('./hod/hod-dashboard.component').then(m => m.HodDashboardComponent) },
      { path: 'admissions',   loadComponent: () => import('./hod/admissions.component').then(m => m.AdmissionsComponent) },
      { path: 'students',     loadComponent: () => import('./hod/students.component').then(m => m.StudentsComponent) },
      { path: 'teachers',     loadComponent: () => import('./hod/teachers.component').then(m => m.TeachersComponent) },
      { path: 'timetable',    loadComponent: () => import('./hod/timetable.component').then(m => m.TimetableComponent) },
      { path: 'rooms',        loadComponent: () => import('./hod/rooms.component').then(m => m.RoomsComponent) },
      { path: 'attendance',   loadComponent: () => import('./hod/attendance.component').then(m => m.AttendanceComponent) },
      { path: 'salary',       loadComponent: () => import('./hod/payroll.component').then(m => m.PayrollComponent) },
      { path: 'announcements',loadComponent: () => import('./hod/announcements.component').then(m => m.AnnouncementsComponent) },
      { path: 'leaves',       loadComponent: () => import('./hod/leaves.component').then(m => m.LeavesComponent) },
      { path: 'exams',        loadComponent: () => import('./hod/exams.component').then(m => m.ExamsComponent) },
      { path: 'reports',      loadComponent: () => import('./hod/reports.component').then(m => m.ReportsComponent) },
      { path: 'facilities',   loadComponent: () => import('./hod/facilities.component').then(m => m.FacilitiesComponent) },
      { path: 'permissions',  loadComponent: () => import('./hod/permissions.component').then(m => m.PermissionsComponent) },
      { path: 'ai',           loadComponent: () => import('./shared/components/ai-command-center.component').then(m => m.AiCommandCenterComponent) },
    ]
  },

  // Teacher routes
  { path: 'teacher', canActivate: [authGuard], data: { role: 'teacher' },
    loadComponent: () => import('./teacher/teacher-layout.component').then(m => m.TeacherLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',    loadComponent: () => import('./teacher/teacher-dashboard.component').then(m => m.TeacherDashboardComponent) },
      { path: 'timetable',    loadComponent: () => import('./teacher/teacher-timetable.component').then(m => m.TeacherTimetableComponent) },
      { path: 'attendance',   loadComponent: () => import('./teacher/take-attendance.component').then(m => m.TakeAttendanceComponent) },
      { path: 'att-report',   loadComponent: () => import('./teacher/att-report.component').then(m => m.AttReportComponent) },
      { path: 'rooms',        loadComponent: () => import('./teacher/teacher-rooms.component').then(m => m.TeacherRoomsComponent) },
      { path: 'salary',       loadComponent: () => import('./teacher/teacher-salary.component').then(m => m.TeacherSalaryComponent) },
      { path: 'leave',        loadComponent: () => import('./teacher/teacher-leave.component').then(m => m.TeacherLeaveComponent) },
      { path: 'planner',      loadComponent: () => import('./teacher/teacher-planner.component').then(m => m.TeacherPlannerComponent) },
      { path: 'assignments',  loadComponent: () => import('./teacher/teacher-assignments.component').then(m => m.TeacherAssignmentsComponent) },
      { path: 'quizzes',      loadComponent: () => import('./teacher/teacher-quizzes.component').then(m => m.TeacherQuizzesComponent) },
      { path: 'progress',     loadComponent: () => import('./teacher/teacher-progress.component').then(m => m.TeacherProgressComponent) },
      { path: 'announcements',loadComponent: () => import('./teacher/teacher-announcements.component').then(m => m.TeacherAnnouncementsComponent) },
      { path: 'profile',      loadComponent: () => import('./teacher/teacher-profile.component').then(m => m.TeacherProfileComponent) },
      { path: 'ai',           loadComponent: () => import('./shared/components/ai-command-center.component').then(m => m.AiCommandCenterComponent) },
    ]
  },

  // Student routes
  { path: 'student', canActivate: [authGuard], data: { role: 'student' },
    loadComponent: () => import('./student/student-layout.component').then(m => m.StudentLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',    loadComponent: () => import('./student/student-dashboard.component').then(m => m.StudentDashboardComponent) },
      { path: 'timetable',    loadComponent: () => import('./student/student-timetable.component').then(m => m.StudentTimetableComponent) },
      { path: 'attendance',   loadComponent: () => import('./student/student-attendance.component').then(m => m.StudentAttendanceComponent) },
      { path: 'fees',         loadComponent: () => import('./student/student-fees.component').then(m => m.StudentFeesComponent) },
      { path: 'assignments',  loadComponent: () => import('./student/student-assignments.component').then(m => m.StudentAssignmentsComponent) },
      { path: 'results',      loadComponent: () => import('./student/student-results.component').then(m => m.StudentResultsComponent) },
      { path: 'leave',        loadComponent: () => import('./student/student-leave.component').then(m => m.StudentLeaveComponent) },
      { path: 'complaints',   loadComponent: () => import('./student/student-complaints.component').then(m => m.StudentComplaintsComponent) },
      { path: 'certificates', loadComponent: () => import('./student/student-certificates.component').then(m => m.StudentCertificatesComponent) },
      { path: 'announcements',loadComponent: () => import('./student/student-announcements.component').then(m => m.StudentAnnouncementsComponent) },
      { path: 'profile',      loadComponent: () => import('./student/student-profile.component').then(m => m.StudentProfileComponent) },
      { path: 'ai',           loadComponent: () => import('./shared/components/ai-command-center.component').then(m => m.AiCommandCenterComponent) },
    ]
  },

  { path: 'parent', canActivate: [authGuard], data: { role: 'parent' },
    loadComponent: () => import('./parent/parent-layout.component').then(m => m.ParentLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./parent/parent-dashboard.component').then(m => m.ParentDashboardComponent) },
      { path: 'attendance', loadComponent: () => import('./parent/parent-attendance.component').then(m => m.ParentAttendanceComponent) },
      { path: 'timetable', loadComponent: () => import('./parent/parent-timetable.component').then(m => m.ParentTimetableComponent) },
      { path: 'fees', loadComponent: () => import('./parent/parent-fees.component').then(m => m.ParentFeesComponent) },
      { path: 'results', loadComponent: () => import('./parent/parent-results.component').then(m => m.ParentResultsComponent) },
      { path: 'reports', loadComponent: () => import('./parent/parent-reports.component').then(m => m.ParentReportsComponent) },
      { path: 'inbox', loadComponent: () => import('./parent/parent-inbox.component').then(m => m.ParentInboxComponent) },
      { path: 'ai', loadComponent: () => import('./shared/components/ai-command-center.component').then(m => m.AiCommandCenterComponent) },
    ]
  },

  { path: '**', redirectTo: '/login' }
];
