import { ChangeDetectionStrategy, Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app">
      <div class="sidebar-overlay" *ngIf="isMobile() && !collapsed()" (click)="closeSidebar()"></div>
      <aside class="sidebar" [class.collapsed]="collapsed()">
        <div class="brand">
          <div class="brand-logo">
            <div class="brand-icon">🧭</div>
            <div class="brand-text">
              <div class="brand-name">Smart Campus</div>
              <div class="brand-sub">ADMIN CONSOLE</div>
            </div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/admin/dashboard" class="nav-item" routerLinkActive="active"><span class="icon">🏠</span><span class="nav-label">Dashboard</span></a>
          <a routerLink="/admin/users" class="nav-item" routerLinkActive="active"><span class="icon">👥</span><span class="nav-label">Users</span></a>
          <a routerLink="/admin/roles" class="nav-item" routerLinkActive="active"><span class="icon">🔐</span><span class="nav-label">Roles</span></a>
          <a routerLink="/admin/finance" class="nav-item" routerLinkActive="active"><span class="icon">💳</span><span class="nav-label">Finance</span></a>
          <a routerLink="/admin/operations" class="nav-item" routerLinkActive="active"><span class="icon">🏫</span><span class="nav-label">Campus Ops</span></a>
          <a routerLink="/admin/ai" class="nav-item" routerLinkActive="active"><span class="icon">🧠</span><span class="nav-label">AI Command</span></a>
          <a routerLink="/admin/structure" class="nav-item" routerLinkActive="active"><span class="icon">🏫</span><span class="nav-label">Academic Setup</span></a>
          <a routerLink="/admin/settings" class="nav-item" routerLinkActive="active"><span class="icon">⚙️</span><span class="nav-label">Settings</span></a>
          <a routerLink="/admin/audit" class="nav-item" routerLinkActive="active"><span class="icon">📜</span><span class="nav-label">Audit Logs</span></a>
          <a routerLink="/admin/backup" class="nav-item" routerLinkActive="active"><span class="icon">💾</span><span class="nav-label">Backup</span></a>
        </nav>

        <div class="sidebar-footer">
          <div class="nav-item logout" (click)="auth.logout()"><span class="icon">🚪</span><span class="nav-label">Logout</span></div>
        </div>
      </aside>

      <div class="main">
        <header class="topbar">
          <button class="btn-icon" (click)="toggleSidebar()">☰</button>
          <div class="topbar-title">{{pageTitle()}}</div>
        </header>
        <div class="content fade-in">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app{display:flex;height:100vh;overflow:hidden;position:relative}
    .sidebar{width:260px;min-width:260px;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;transition:width .3s,transform .3s ease;overflow-y:auto}
    .sidebar.collapsed{width:74px;min-width:74px}
    .sidebar.collapsed .brand-text,.sidebar.collapsed .nav-label{display:none}
    .main{flex:1;display:flex;flex-direction:column;overflow:hidden}
    .brand{padding:20px 16px;border-bottom:1px solid var(--border)}
    .brand-logo{display:flex;align-items:center;gap:10px}
    .brand-icon{width:38px;height:38px;border-radius:12px;background:var(--gradient-cool);display:flex;align-items:center;justify-content:center}
    .brand-name{font-size:13px;font-weight:700;color:var(--text)}
    .brand-sub{font-size:10px;color:var(--text2);letter-spacing:1px}
    .sidebar-nav{display:grid;padding:10px 0;gap:4px}
    .nav-item{display:flex;align-items:center;gap:10px;padding:10px 16px;color:var(--text2);text-decoration:none;cursor:pointer}
    .nav-item.active,.nav-item:hover{background:rgba(255,255,255,.05);color:var(--text)}
    .icon{width:20px;text-align:center}
    .sidebar-footer{margin-top:auto;padding:12px 16px;border-top:1px solid var(--border)}
    .logout{color:var(--danger)}
    .topbar{height:64px;background:var(--surface);border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 24px;gap:16px}
    .topbar-title{font-size:16px;font-weight:600;color:var(--text)}
    .content{flex:1;overflow-y:auto;padding:24px}
    .sidebar-overlay{position:fixed;inset:0;background:rgba(10,14,23,.45);backdrop-filter:blur(4px);z-index:98}

    @media (max-width: 900px){
      .sidebar{position:fixed;left:0;top:0;bottom:0;z-index:99;width:280px;min-width:280px;box-shadow:0 30px 80px rgba(0,0,0,.35)}
      .sidebar.collapsed{width:280px;min-width:280px;transform:translateX(-100%)}
      .sidebar.collapsed .brand-text,.sidebar.collapsed .nav-label{display:block}
      .content{padding:16px}
      .topbar{padding:0 16px}
    }
  `]
})
export class AdminLayoutComponent {
  isMobile = signal(typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  collapsed = signal(this.isMobile());
  pageTitle = signal('Admin Console');

  titles: Record<string, string> = {
    '/admin/dashboard': 'Admin Dashboard',
    '/admin/users': 'User Management',
    '/admin/roles': 'Roles & Permissions',
    '/admin/finance': 'Finance & Fee Control',
    '/admin/operations': 'Campus Operations',
    '/admin/notifications': 'Notification Center',
    '/admin/complaints': 'Complaint Desk',
    '/admin/library': 'Library Management',
    '/admin/hostel': 'Hostel Management',
    '/admin/transport': 'Transport Management',
    '/admin/certificates': 'Certificate Requests',
    '/admin/events': 'Event Management',
    '/admin/placements': 'Placement Cell',
    '/admin/ai': 'Campus AI Command Center',
    '/admin/structure': 'Academic Setup',
    '/admin/settings': 'System Settings',
    '/admin/audit': 'Audit Logs',
    '/admin/backup': 'Backup & Restore',
  };

  constructor(public auth: AuthService, router: Router) {
    router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe((event: any) => {
      this.pageTitle.set(this.titles[event.urlAfterRedirects] || 'Admin Console');
      if (this.isMobile()) {
        this.collapsed.set(true);
      }
    });
  }

  toggleSidebar() {
    this.collapsed.update(value => !value);
  }

  closeSidebar() {
    this.collapsed.set(true);
  }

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
