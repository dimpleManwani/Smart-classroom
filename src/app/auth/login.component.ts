// src/app/auth/login.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-shell">
        <section class="login-showcase">
          <div class="showcase-badge">Academic Command Center</div>
          <h1>Premium campus operations for scheduling, analytics, and approvals.</h1>
          <p class="showcase-copy">
            Manage attendance, faculty workload, alerts, announcements, and timetable intelligence from one polished workspace.
          </p>
          <div class="showcase-grid">
            <div class="showcase-card">
              <span>92%</span>
              <small>Class coverage tracked live</small>
            </div>
            <div class="showcase-card">
              <span>18</span>
              <small>Approvals handled from one feed</small>
            </div>
            <div class="showcase-card">
              <span>AI</span>
              <small>Conflict-aware timetable suggestions</small>
            </div>
          </div>
        </section>

        <div class="login-card">
          <div class="login-brand">
            <div class="login-icon">🎓</div>
            <div class="login-title">Smart Classroom</div>
            <div class="login-sub">Timetable Scheduler Pro</div>
          </div>

          <div class="role-chip-row">
            <span class="chip active-chip">Live Demo</span>
            <span class="chip">Multi-role access</span>
          </div>

          <div class="form-group">
            <label>Select Role</label>
            <div class="role-selector">
              <button type="button" *ngFor="let r of roles" class="role-btn" [class.active]="role === r.key" (click)="selectRole(r.key)">
                <span>{{r.icon}}</span>
                <span>{{r.label}}</span>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>Email / Roll Number</label>
            <input type="text" [(ngModel)]="email" placeholder="Enter email or roll number" />
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="pass" placeholder="Enter password" (keyup.enter)="doLogin()" />
          </div>

          <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>

          <button class="btn btn-primary btn-lg w-full" (click)="doLogin()">Enter Workspace</button>

          <div class="demo-box">
            <strong>Demo Credentials</strong>
            <div>Admin: admin&#64;campus.com / admin123</div>
            <div>HOD: hod&#64;gmail.com / 1234</div>
            <div>Teacher: anjali&#64;school.com / teacher123</div>
            <div>Student: MCA2024001 / MCA2024001</div>
            <div>Parent: parent&#64;campus.com / parent123</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px;
    }
    .login-shell {
      width: min(1120px, 100%);
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      border: 1px solid var(--border2);
      border-radius: 32px;
      overflow: hidden;
      background: linear-gradient(180deg, rgba(8, 20, 36, 0.96) 0%, rgba(9, 18, 35, 0.9) 100%);
      box-shadow: 0 30px 80px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(18px);
    }
    .login-showcase {
      padding: 56px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background:
        radial-gradient(circle at top right, rgba(255, 107, 87, 0.28), transparent 30%),
        radial-gradient(circle at bottom left, rgba(87, 199, 255, 0.22), transparent 32%),
        linear-gradient(180deg, rgba(18, 41, 72, 0.75) 0%, rgba(8, 18, 33, 0.92) 100%);
    }
    .showcase-badge {
      width: fit-content;
      padding: 8px 12px;
      border-radius: 999px;
      background: rgba(255,255,255,.08);
      border: 1px solid rgba(255,255,255,.12);
      color: var(--text);
      font-size: 12px;
      letter-spacing: .08em;
      text-transform: uppercase;
    }
    h1 {
      margin-top: 28px;
      font-size: clamp(34px, 4vw, 56px);
      line-height: 1.02;
      letter-spacing: -0.05em;
      color: var(--text);
      max-width: 9ch;
    }
    .showcase-copy {
      margin-top: 18px;
      color: var(--text2);
      font-size: 15px;
      line-height: 1.7;
      max-width: 42ch;
    }
    .showcase-grid {
      margin-top: 40px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .showcase-card {
      padding: 18px;
      border-radius: 22px;
      border: 1px solid rgba(255,255,255,.1);
      background: rgba(255,255,255,.05);
      backdrop-filter: blur(10px);
    }
    .showcase-card span {
      display: block;
      font-size: 24px;
      font-weight: 800;
      color: var(--text);
    }
    .showcase-card small {
      display: block;
      margin-top: 8px;
      color: var(--text2);
      font-size: 12px;
      line-height: 1.5;
    }
    .login-card {
      padding: 44px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: rgba(8, 18, 34, 0.78);
    }
    .login-brand { margin-bottom: 28px; }
    .login-icon  {
      width: 72px;
      height: 72px;
      background: var(--gradient-main);
      border-radius: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      margin-bottom: 14px;
      box-shadow: 0 18px 34px rgba(255, 107, 87, .22);
    }
    .login-title { font-size: 28px; font-weight: 800; color: var(--text); letter-spacing: -0.04em; }
    .login-sub   { font-size: 13px; color: var(--text2); margin-top: 6px; }
    .role-chip-row { display: flex; gap: 8px; margin-bottom: 18px; }
    .active-chip { background: rgba(87, 199, 255, .12); border-color: rgba(87,199,255,.24); color: var(--info); }
    .role-selector { display: flex; gap: 10px; margin-top: 8px; }
    .role-btn {
      flex: 1;
      padding: 14px 10px;
      border-radius: 18px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,.04);
      color: var(--text2);
      cursor: pointer;
      font-size: 12px;
      font-weight: 700;
      transition: all .2s;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .role-btn.active {
      border-color: rgba(255,107,87,.32);
      background: linear-gradient(180deg, rgba(255,107,87,.16) 0%, rgba(243,180,76,.08) 100%);
      color: #fff;
      transform: translateY(-1px);
    }
    .demo-box {
      margin-top: 22px;
      padding: 16px;
      background: rgba(255,255,255,.04);
      border: 1px solid var(--border);
      border-radius: 18px;
      font-size: 12px;
      color: var(--text2);
      strong { display: block; color: var(--text); margin-bottom: 6px; }
      div { margin-top: 6px; font-family: 'Courier New', monospace; }
    }
    @media (max-width: 900px) {
      .login-shell { grid-template-columns: 1fr; }
      .login-showcase { padding: 32px; }
      .login-card { padding: 32px; }
      .showcase-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class LoginComponent {
  role = 'hod';
  email = 'hod@gmail.com';
  pass  = '1234';
  error = signal('');

  roles = [
    { key: 'admin',   icon: '🧭', label: 'Admin' },
    { key: 'hod',     icon: '👔', label: 'HOD' },
    { key: 'teacher', icon: '👨‍🏫', label: 'Teacher' },
    { key: 'student', icon: '👨‍🎓', label: 'Student' },
    { key: 'parent',  icon: '👨‍👩‍👧', label: 'Parent' },
  ];

  constructor(private auth: AuthService) {}

  selectRole(r: string) {
    this.role = r;
    if (r === 'admin') { this.email = 'admin@campus.com'; this.pass = 'admin123'; }
    else if (r === 'hod') { this.email = 'hod@gmail.com'; this.pass = '1234'; }
    else if (r === 'teacher') { this.email = 'anjali@school.com'; this.pass = 'teacher123'; }
    else if (r === 'student') { this.email = 'MCA2024001'; this.pass = 'MCA2024001'; }
    else { this.email = 'parent@campus.com'; this.pass = 'parent123'; }
    this.error.set('');
  }

  doLogin() {
    const err = this.auth.login(this.email, this.pass, this.role);
    this.error.set(err ?? '');
  }
}
