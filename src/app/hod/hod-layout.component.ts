// src/app/hod/hod-layout.component.ts
import { ChangeDetectionStrategy, Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService, initials, avatarColor } from '../shared/services/data.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-hod-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app">
      <div class="sidebar-overlay" *ngIf="isMobile() && !collapsed()" (click)="closeSidebar()"></div>
      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="collapsed()">
        <div class="brand">
          <div class="brand-logo">
            <div class="brand-icon">🎓</div>
            <div class="brand-text">
              <div class="brand-name">SmartClass</div>
              <div class="brand-sub">SCHEDULER PRO</div>
            </div>
          </div>
        </div>

        <div class="sidebar-user">
          <div class="avatar" [style.background]="avatarColor(user()?.name || '')" style="width:38px;height:38px;font-size:14px;color:#fff">
            {{initials(user()?.name || '')}}
          </div>
          <div class="user-info">
            <div class="user-name">{{user()?.name}}</div>
            <div class="user-role">HOD · {{user()?.empId}}</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="nav-section">Main</div>
          <a routerLink="/hod/dashboard" class="nav-item" routerLinkActive="active">
            <span class="icon">🏠</span><span class="nav-label">Dashboard</span>
          </a>
          <a routerLink="/hod/admissions" class="nav-item" routerLinkActive="active">
            <span class="icon">📋</span><span class="nav-label">Admissions</span>
            <span class="nav-badge" *ngIf="pendingCount() > 0">{{pendingCount()}}</span>
          </a>

          <div class="nav-section">Academic</div>
          <a routerLink="/hod/students" class="nav-item" routerLinkActive="active">
            <span class="icon">👨‍🎓</span><span class="nav-label">Students</span>
          </a>
          <a routerLink="/hod/teachers" class="nav-item" routerLinkActive="active">
            <span class="icon">👨‍🏫</span><span class="nav-label">Teachers</span>
          </a>
          <a routerLink="/hod/timetable" class="nav-item" routerLinkActive="active">
            <span class="icon">🗓️</span><span class="nav-label">Timetable</span>
            <span class="nav-badge" *ngIf="data.pendingTT().length > 0">{{data.pendingTT().length}}</span>
          </a>
          <a routerLink="/hod/exams" class="nav-item" routerLinkActive="active">
            <span class="icon">📝</span><span class="nav-label">Exams</span>
          </a>
          <a routerLink="/hod/rooms" class="nav-item" routerLinkActive="active">
            <span class="icon">🏛️</span><span class="nav-label">Classrooms</span>
            <span class="nav-badge" *ngIf="data.pendingRooms().length > 0">{{data.pendingRooms().length}}</span>
          </a>
          <a routerLink="/hod/facilities" class="nav-item" routerLinkActive="active">
            <span class="icon">🧩</span><span class="nav-label">Facilities</span>
          </a>

          <div class="nav-section">Management</div>
          <a routerLink="/hod/attendance" class="nav-item" routerLinkActive="active">
            <span class="icon">✅</span><span class="nav-label">Attendance</span>
          </a>
          <a routerLink="/hod/salary" class="nav-item" routerLinkActive="active">
            <span class="icon">💰</span><span class="nav-label">Salary & Payroll</span>
            <span class="nav-badge" *ngIf="data.pendingSalary().length > 0">{{data.pendingSalary().length}}</span>
          </a>
          <a routerLink="/hod/announcements" class="nav-item" routerLinkActive="active">
            <span class="icon">📢</span><span class="nav-label">Announcements</span>
          </a>
          <a routerLink="/hod/leaves" class="nav-item" routerLinkActive="active">
            <span class="icon">📝</span><span class="nav-label">Leaves & Permissions</span>
            <span class="nav-badge" *ngIf="data.pendingLeaves().length > 0">{{data.pendingLeaves().length}}</span>
          </a>
          <a routerLink="/hod/permissions" class="nav-item" routerLinkActive="active">
            <span class="icon">🔐</span><span class="nav-label">Permissions</span>
          </a>
          <a routerLink="/hod/reports" class="nav-item" routerLinkActive="active">
            <span class="icon">📈</span><span class="nav-label">Reports</span>
          </a>
          <a routerLink="/hod/ai" class="nav-item" routerLinkActive="active">
            <span class="icon">🧠</span><span class="nav-label">AI Command</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="nav-item logout" (click)="logout()">
            <span class="icon">🚪</span><span class="nav-label">Logout</span>
          </div>
        </div>
      </aside>

      <!-- Main -->
      <div class="main">
        <header class="topbar">
          <button class="btn-icon" (click)="toggleSidebar()">☰</button>
          <div class="topbar-title">{{pageTitle()}}</div>
          <div class="topbar-actions">
            <span style="font-size:12px;color:var(--text2)">📅 {{dateStr}}</span>
            <span class="notif-btn" (click)="showNotif()">🔔
              <span class="notif-count" *ngIf="pendingCount() > 0">{{pendingCount()}}</span>
            </span>
          </div>
        </header>
        <div class="content fade-in">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app     { display: flex; height: 100vh; overflow: hidden; position: relative; }
    .sidebar { width: 260px; min-width: 260px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; transition: width .3s, transform .3s ease; overflow-y: auto; overflow-x: hidden; z-index: 100; }
    .sidebar.collapsed { width: 68px; min-width: 68px; }
    .sidebar.collapsed .brand-text, .sidebar.collapsed .user-info, .sidebar.collapsed .nav-label,
    .sidebar.collapsed .nav-badge, .sidebar.collapsed .nav-section { display: none; }
    .main    { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
    .brand   { padding: 20px 16px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
    .brand-logo { display: flex; align-items: center; gap: 10px; }
    .brand-icon { width: 36px; height: 36px; background: linear-gradient(135deg, var(--highlight), var(--purple)); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    .brand-name { font-size: 13px; font-weight: 700; color: var(--text); letter-spacing: .5px; }
    .brand-sub  { font-size: 10px; color: var(--text2); letter-spacing: 1px; }
    .sidebar-user { padding: 12px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
    .user-name { font-size: 13px; font-weight: 600; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { font-size: 11px; color: var(--text2); }
    .sidebar-nav { flex: 1; padding: 8px 0; }
    .nav-section { padding: 8px 16px 4px; font-size: 10px; font-weight: 600; color: var(--text3); letter-spacing: 1.5px; text-transform: uppercase; }
    .nav-item {
      display: flex; align-items: center; gap: 10px; padding: 10px 16px; cursor: pointer;
      transition: all .2s; color: var(--text2); font-size: 13px; text-decoration: none;
      &:hover { background: var(--surface2); color: var(--text); }
      &.active { background: linear-gradient(90deg, rgba(233,69,96,.15), transparent); color: var(--highlight); border-left: 3px solid var(--highlight); }
      &.logout { color: var(--danger); }
    }
    .icon { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
    .nav-badge { margin-left: auto; background: var(--highlight); color: #fff; font-size: 10px; padding: 2px 7px; border-radius: 10px; font-weight: 600; }
    .sidebar-footer { padding: 12px 16px; border-top: 1px solid var(--border); }
    .topbar { height: 64px; background: var(--surface); border-bottom: 1px solid var(--border); display: flex; align-items: center; padding: 0 24px; gap: 16px; flex-shrink: 0; }
    .topbar-title { flex: 1; font-size: 16px; font-weight: 600; color: var(--text); }
    .topbar-actions { display: flex; align-items: center; gap: 12px; }
    .content { flex: 1; overflow-y: auto; padding: 24px; background: var(--bg); }
    .notif-btn { position: relative; font-size: 18px; cursor: pointer; }
    .notif-count { position: absolute; top: -6px; right: -6px; background: var(--highlight); color: #fff; font-size: 9px; padding: 1px 4px; border-radius: 8px; font-weight: 700; }
    .sidebar-overlay{ position: fixed; inset: 0; background: rgba(10,14,23,.45); backdrop-filter: blur(4px); z-index: 98; }

    @media (max-width: 900px) {
      .sidebar { position: fixed; left: 0; top: 0; bottom: 0; width: 280px; min-width: 280px; box-shadow: 0 30px 80px rgba(0,0,0,.35); }
      .sidebar.collapsed { width: 280px; min-width: 280px; transform: translateX(-100%); }
      .sidebar.collapsed .brand-text, .sidebar.collapsed .user-info, .sidebar.collapsed .nav-label,
      .sidebar.collapsed .nav-badge, .sidebar.collapsed .nav-section { display: block; }
      .topbar { padding: 0 16px; }
      .content { padding: 16px; }
      .topbar-actions span:first-child { display: none; }
    }
  `]
})
export class HodLayoutComponent {
  isMobile = signal(typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  collapsed = signal(this.isMobile());
  initials = initials;
  avatarColor = avatarColor;

  dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  pageTitles: Record<string, string> = {
    '/hod/dashboard': 'Dashboard', '/hod/admissions': 'Admissions & Approvals',
    '/hod/students': 'Student Management', '/hod/teachers': 'Teacher Management',
    '/hod/timetable': 'Timetable Management', '/hod/exams': 'Exam Management',
    '/hod/rooms': 'Classroom Management', '/hod/facilities': 'Facilities & Assets',
    '/hod/attendance': 'Attendance Overview', '/hod/salary': 'Salary & Payroll',
    '/hod/announcements': 'Announcements', '/hod/leaves': 'Leave & Permission Approvals',
    '/hod/permissions': 'Permissions & Access', '/hod/reports': 'Department Reports',
    '/hod/ai': 'Campus AI Command Center',
  };

  pageTitle = signal('Dashboard');

  constructor(public auth: AuthService, public data: DataService, private router: Router) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.pageTitle.set(this.pageTitles[e.urlAfterRedirects] || 'Dashboard');
      if (this.isMobile()) {
        this.collapsed.set(true);
      }
    });
  }

  user()        { return this.auth.currentUser(); }
  pendingCount(){ return this.data.totalPending(); }
  toggleSidebar() { this.collapsed.update(v => !v); }
  closeSidebar() { this.collapsed.set(true); }
  logout()      { this.auth.logout(); }
  showNotif()   { alert(`Pending Approvals: ${this.pendingCount()}\n- Students: ${this.data.pendingStudents().length}\n- Teachers: ${this.data.pendingTeachers().length}\n- Timetable: ${this.data.pendingTT().length}\n- Rooms: ${this.data.pendingRooms().length}\n- Salary: ${this.data.pendingSalary().length}\n- Leaves: ${this.data.pendingLeaves().length}`); }

  @HostListener('window:resize')
  onResize() {
    const mobile = typeof window !== 'undefined' && window.innerWidth <= 900;
    this.isMobile.set(mobile);
    if (!mobile && this.collapsed()) {
      this.collapsed.set(false);
    }
    if (mobile && !this.collapsed()) {
      return;
    }
    if (mobile) {
      this.collapsed.set(true);
    }
  }
}
