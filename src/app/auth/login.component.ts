// src/app/auth/login.component.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="login-page">
      <div class="login-shell">
        <section class="login-showcase">
          <div class="showcase-badge">Campus Operations Suite</div>
          <h1>Smarter Campus. Smoother Days.</h1>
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
            <div class="login-sub">Secure campus workspace</div>
          </div>

          <div class="role-chip-row">
            <span class="chip active-chip">Institution Access</span>
            <span class="chip">Role-based workspace</span>
          </div>

          <div class="form-group">
            <label>Select Role</label>
            <div class="role-selector">
              <button type="button" *ngFor="let r of roles()" class="role-btn" [class.active]="role === r.key" (click)="selectRole(r.key)">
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
      padding: 22px;
      overflow-x: hidden;
    }
    .login-shell {
      width: min(940px, 100%);
      max-width: 100%;
      display: grid;
      grid-template-columns: 1fr minmax(360px, 420px);
      border: 1px solid var(--border2);
      border-radius: 28px;
      overflow: hidden;
      background: linear-gradient(180deg, rgba(8, 20, 36, 0.96) 0%, rgba(9, 18, 35, 0.9) 100%);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.36);
      backdrop-filter: blur(18px);
    }
    .login-showcase,
    .login-card {
      min-width: 0;
    }
    .login-showcase {
      padding: 38px 36px;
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
      margin-top: 20px;
      font-size: clamp(28px, 3vw, 42px);
      line-height: 1.04;
      letter-spacing: -0.05em;
      color: var(--text);
      max-width: 10ch;
    }
    .showcase-copy {
      margin-top: 12px;
      color: var(--text2);
      font-size: 14px;
      line-height: 1.6;
      max-width: 36ch;
    }
    .showcase-grid {
      margin-top: 26px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .showcase-card {
      padding: 14px;
      border-radius: 18px;
      border: 1px solid rgba(255,255,255,.1);
      background: rgba(255,255,255,.05);
      backdrop-filter: blur(10px);
    }
    .showcase-card span {
      display: block;
      font-size: 20px;
      font-weight: 800;
      color: var(--text);
    }
    .showcase-card small {
      display: block;
      margin-top: 6px;
      color: var(--text2);
      font-size: 11px;
      line-height: 1.45;
    }
    .login-card {
      padding: 30px 28px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: rgba(8, 18, 34, 0.78);
    }
    .login-brand { margin-bottom: 18px; }
    .login-icon  {
      width: 58px;
      height: 58px;
      background: var(--gradient-main);
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      margin-bottom: 10px;
      box-shadow: 0 14px 24px rgba(255, 107, 87, .18);
    }
    .login-title { font-size: 24px; font-weight: 800; color: var(--text); letter-spacing: -0.04em; }
    .login-sub   { font-size: 12px; color: var(--text2); margin-top: 4px; }
    .role-chip-row { display: flex; gap: 8px; margin-bottom: 14px; }
    .form-group label {
      font-size: 12px;
      margin-bottom: 6px;
    }
    .form-group input,
    .form-group select,
    .form-group textarea {
      min-height: 44px;
      padding: 11px 14px;
      border-radius: 14px;
      font-size: 13px;
    }
    .active-chip { background: rgba(87, 199, 255, .12); border-color: rgba(87,199,255,.24); color: var(--info); }
    .role-selector { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
    .role-btn {
      padding: 11px 8px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,.04);
      color: var(--text2);
      cursor: pointer;
      font-size: 11px;
      font-weight: 700;
      transition: all .2s;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      min-height: 62px;
    }
    .role-btn.active {
      border-color: rgba(255,107,87,.32);
      background: linear-gradient(180deg, rgba(255,107,87,.16) 0%, rgba(243,180,76,.08) 100%);
      color: #fff;
      transform: translateY(-1px);
    }
    @media (max-width: 900px) {
      .login-shell { grid-template-columns: 1fr; }
      .login-showcase { padding: 28px; }
      .login-card { padding: 28px; }
      .showcase-grid { grid-template-columns: 1fr; }
      .role-selector { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .login-page {
        align-items: flex-start;
        padding: 14px;
      }
      .login-shell {
        width: 100%;
        border-radius: 22px;
      }
      .login-showcase {
        padding: 20px 18px;
      }
      h1 {
        margin-top: 12px;
        font-size: 26px;
        max-width: none;
      }
      .showcase-copy {
        font-size: 13px;
        max-width: none;
      }
      .login-card {
        padding: 20px 18px;
      }
      .login-brand {
        margin-bottom: 14px;
      }
      .login-icon {
        width: 52px;
        height: 52px;
        font-size: 24px;
        border-radius: 18px;
      }
      .login-title {
        font-size: 22px;
      }
      .role-chip-row {
        flex-wrap: wrap;
      }
      .role-selector {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }
      .role-btn {
        min-height: 58px;
        padding: 10px 8px;
        font-size: 11px;
      }
      .role-btn span:last-child {
        overflow-wrap: anywhere;
      }
      .btn-lg {
        min-height: 48px;
        padding-block: 12px;
      }
    }
    @media (max-width: 420px) {
      .login-page {
        padding: 10px;
      }
      .login-shell {
        border-radius: 18px;
      }
      .login-showcase {
        padding: 16px 14px;
      }
      .login-card {
        padding: 16px 14px;
      }
      .login-brand {
        margin-bottom: 12px;
      }
      .role-selector {
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      .role-chip-row {
        gap: 6px;
      }
      .chip {
        font-size: 10px;
        padding: 4px 8px;
      }
      .showcase-card {
        padding: 10px;
      }
      .showcase-card span {
        font-size: 16px;
      }
      h1 {
        font-size: 22px;
      }
      .login-title {
        font-size: 20px;
      }
      .login-sub {
        font-size: 11px;
      }
      .form-group {
        margin-bottom: 12px;
      }
      .form-group label {
        font-size: 11px;
      }
      .form-group input,
      .form-group select,
      .form-group textarea {
        min-height: 40px;
        padding: 10px 12px;
        border-radius: 12px;
        font-size: 12px;
      }
      .role-btn {
        min-height: 52px;
        padding: 8px 6px;
        border-radius: 14px;
      }
      .btn-lg {
        min-height: 44px;
        font-size: 14px;
      }
    }
    @media (max-width: 360px) {
      .login-showcase {
        display: none;
      }
      .login-card {
        padding: 18px 12px;
      }
      .role-selector {
        grid-template-columns: 1fr;
      }
      .role-btn {
        min-height: 58px;
        flex-direction: row;
        justify-content: center;
      }
    }
  `]
})
export class LoginComponent {
  role = 'hod';
  email = '';
  pass  = '';
  error = signal('');
  constructor(private auth: AuthService, public data: DataService) {
  }

  roles() {
    return this.data.roleAccess().map(role => ({ key: role.key, icon: role.icon, label: role.name }));
  }

  selectRole(r: string) {
    this.role = r;
    this.email = '';
    this.pass = '';
    this.error.set('');
  }

  doLogin() {
    const err = this.auth.login(this.email, this.pass, this.role);
    this.error.set(err ?? '');
  }
}
