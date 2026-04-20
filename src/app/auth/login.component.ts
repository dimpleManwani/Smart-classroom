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
              <span>{{todayLabel}}</span>
              <small>Live access date for today's academic operations</small>
            </div>
            <div class="showcase-card">
              <span>{{data.approvedStudents().length}}</span>
              <small>Approved student records ready for portal access</small>
            </div>
            <div class="showcase-card">
              <span>{{data.pendingAccessRequests().length}}</span>
              <small>Access requests currently waiting for approval</small>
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
          <button class="access-link" type="button" (click)="openNewUser()">New user? Request account access</button>
        </div>
      </div>

      <div class="modal-overlay" *ngIf="showNewUser()" [class.mobile-overlay]="isMobileSheet" (click)="closeNewUser()">
        <div class="modal access-modal" [class.mobile-sheet]="isMobileSheet" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div>
              <div class="modal-title">Request New Account</div>
              <div class="request-copy">Submit your details for admin approval. You will be able to sign in after approval.</div>
            </div>
            <button class="modal-close" (click)="closeNewUser()">✕</button>
          </div>

          <div class="alert alert-success" *ngIf="requestMessage()">{{requestMessage()}}</div>
          <div class="alert alert-danger" *ngIf="requestError()">{{requestError()}}</div>

          <div class="approval-panel">
            <div class="approval-title">Approval Required</div>
            <div class="approval-copy">{{approvalSummary().headline}}</div>
            <div class="approval-tags">
              <span class="approval-tag" *ngFor="let step of approvalSummary().steps">{{step}}</span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Account Type</label>
              <select [(ngModel)]="request.role">
                <option value="admin">Admin</option>
                <option value="hod">HOD</option>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="parent">Parent</option>
              </select>
            </div>
            <div class="form-group">
              <label>{{request.role === 'student' ? 'Roll Number' : 'Email'}}</label>
              <input [(ngModel)]="request.loginId" [placeholder]="request.role === 'student' ? 'Enter roll number' : 'Enter email address'" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group"><label>Full Name</label><input [(ngModel)]="request.name" placeholder="Enter full name" /></div>
            <div class="form-group"><label>Mobile Number</label><input [(ngModel)]="request.phone" placeholder="Enter mobile number" /></div>
          </div>

          <div class="form-row">
            <div class="form-group"><label>Create Password</label><input type="password" [(ngModel)]="request.password" placeholder="Create a password" /></div>
            <div class="form-group" *ngIf="request.role === 'admin' || request.role === 'hod' || request.role === 'teacher'">
              <label>Department</label>
              <select [(ngModel)]="request.dept"><option *ngFor="let dept of data.departments()" [value]="dept">{{dept}}</option></select>
            </div>
          </div>

          <div class="form-row" *ngIf="request.role === 'admin' || request.role === 'hod' || request.role === 'teacher'">
            <div class="form-group"><label>Employee ID</label><input [(ngModel)]="request.empId" placeholder="Enter employee ID" /></div>
            <div class="form-group" *ngIf="request.role === 'teacher'">
              <label>Reporting HOD</label>
              <select [(ngModel)]="request.teacherId"><option value="">Not assigned</option><option *ngFor="let t of data.approvedTeachers()" [value]="t.id">{{t.name}}</option></select>
            </div>
          </div>

          <div class="form-row" *ngIf="request.role === 'student'">
            <div class="form-group"><label>Class</label><select [(ngModel)]="request.class"><option *ngFor="let c of data.classes()" [value]="c">{{c}}</option></select></div>
            <div class="form-group"><label>Section</label><select [(ngModel)]="request.section"><option *ngFor="let s of data.sectionsForClass(request.class)" [value]="s">{{s}}</option></select></div>
          </div>

          <div class="form-row" *ngIf="request.role === 'student'">
            <div class="form-group"><label>Session</label><select [(ngModel)]="request.session"><option *ngFor="let s of data.sessions()" [value]="s">{{s}}</option></select></div>
            <div class="form-group"><label>Assigned Teacher</label><select [(ngModel)]="request.teacherId"><option value="">Not assigned</option><option *ngFor="let t of data.approvedTeachers()" [value]="t.id">{{t.name}}</option></select></div>
          </div>

          <div class="form-group" *ngIf="request.role === 'parent'">
            <label>Child Roll Number</label>
            <input [(ngModel)]="request.childRollNo" placeholder="Enter child roll number" />
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeNewUser()">Cancel</button>
            <button class="btn btn-primary" (click)="submitAccessRequest()">Submit Request</button>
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
    .access-link {
      margin-top: 12px;
      border: 0;
      background: transparent;
      color: var(--info);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
    }
    .access-link:hover {
      color: var(--text);
    }
    .access-modal {
      max-width: 620px;
      width: min(620px, calc(100vw - 20px));
      max-height: min(88vh, 820px);
      overflow: auto;
      overscroll-behavior: contain;
    }
    .mobile-overlay {
      align-items: stretch;
      justify-content: stretch;
      padding: 0;
      background: rgba(3, 9, 19, 0.92);
      backdrop-filter: blur(10px);
    }
    .mobile-sheet {
      width: 100vw;
      max-width: 100vw;
      height: 100dvh;
      max-height: 100dvh;
      min-height: 100dvh;
      margin: 0;
      border-radius: 0;
      border-left: 0;
      border-right: 0;
      border-top: 0;
      padding: max(14px, env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom));
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
    }
    .request-copy {
      margin-top: 4px;
      color: var(--text2);
      font-size: 12px;
      line-height: 1.5;
    }
    .approval-panel {
      margin-bottom: 16px;
      padding: 12px 14px;
      border: 1px solid rgba(87, 199, 255, 0.16);
      border-radius: 16px;
      background: linear-gradient(180deg, rgba(87, 199, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
    }
    .approval-title {
      font-size: 12px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .approval-copy {
      margin-top: 6px;
      color: var(--text2);
      font-size: 12px;
      line-height: 1.55;
    }
    .approval-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    .approval-tag {
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,.1);
      background: rgba(255,255,255,.05);
      color: var(--text);
      font-size: 11px;
      font-weight: 700;
    }
    @media (max-width: 900px) {
      .login-shell { grid-template-columns: 1fr; }
      .login-showcase { padding: 28px; }
      .login-card { padding: 28px; }
      .showcase-grid { grid-template-columns: 1fr; }
      .role-selector { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .access-modal {
        width: min(680px, calc(100vw - 24px));
      }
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
      .access-modal {
        width: 100vw;
        max-width: 100vw;
        max-height: min(92vh, 100dvh);
        min-height: min(72vh, 100dvh);
        margin: 0;
        padding: 16px 14px calc(18px + env(safe-area-inset-bottom));
        border-radius: 20px 20px 0 0;
        border-left: 0;
        border-right: 0;
        border-bottom: 0;
      }
      .access-modal.mobile-sheet {
        max-height: 100dvh;
        min-height: 100dvh;
        border-radius: 0;
        padding: max(14px, env(safe-area-inset-top)) 12px calc(16px + env(safe-area-inset-bottom));
      }
      .modal-header {
        align-items: flex-start;
        gap: 10px;
        position: sticky;
        top: 0;
        z-index: 2;
        padding-bottom: 10px;
        background: linear-gradient(180deg, rgba(14, 28, 49, 0.98) 0%, rgba(14, 28, 49, 0.9) 100%);
      }
      .modal-title {
        font-size: 18px;
      }
      .request-copy {
        font-size: 11px;
      }
      .form-row {
        grid-template-columns: 1fr;
        gap: 10px;
      }
      .modal-footer {
        flex-direction: column-reverse;
        align-items: stretch;
      }
      .modal-footer .btn {
        width: 100%;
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
      .access-modal {
        width: 100vw;
        max-width: 100vw;
        max-height: 100dvh;
        min-height: 78dvh;
        padding: 14px 12px calc(18px + env(safe-area-inset-bottom));
        border-radius: 18px 18px 0 0;
      }
      .access-modal.mobile-sheet {
        min-height: 100dvh;
        border-radius: 0;
        padding: max(12px, env(safe-area-inset-top)) 10px calc(16px + env(safe-area-inset-bottom));
      }
      .approval-panel {
        padding: 10px 12px;
      }
      .approval-tags {
        gap: 6px;
      }
      .approval-tag {
        font-size: 10px;
        padding: 5px 8px;
      }
    }
    @media (max-width: 360px) {
      .login-showcase {
        display: none;
      }
      .login-card {
        padding: 18px 12px;
      }
      .access-modal {
        padding: 12px 10px calc(16px + env(safe-area-inset-bottom));
      }
      .access-modal.mobile-sheet {
        padding: max(10px, env(safe-area-inset-top)) 9px calc(14px + env(safe-area-inset-bottom));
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
  todayLabel = new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  isMobileSheet = typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false;
  error = signal('');
  showNewUser = signal(false);
  requestMessage = signal('');
  requestError = signal('');
  request: any = this.getBlankRequest();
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

  async doLogin() {
    const err = await this.auth.login(this.email, this.pass, this.role);
    this.error.set(err ?? '');
  }

  openNewUser() {
    this.request = this.getBlankRequest();
    this.requestMessage.set('');
    this.requestError.set('');
    this.isMobileSheet = typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false;
    this.showNewUser.set(true);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  approvalSummary() {
    const role = this.request?.role ?? 'student';
    const shared = ['Admin account activation', 'Credential review', 'Portal access enabled'];

    if (role === 'student') {
      return {
        headline: 'Student requests are reviewed by admin first. After account activation, academic records must remain approved before the student can use the portal.',
        steps: [...shared, 'Student profile approval'],
      };
    }

    if (role === 'teacher') {
      return {
        headline: 'Teacher requests require admin account approval and an approved teacher record before sign-in is allowed.',
        steps: [...shared, 'Teacher profile approval'],
      };
    }

    if (role === 'parent') {
      return {
        headline: 'Parent requests are approved by admin and linked to the child student record before access is granted.',
        steps: ['Admin account activation', 'Child record link', 'Parent portal access'],
      };
    }

    if (role === 'hod') {
      return {
        headline: 'HOD requests require admin verification before department controls and approval tools are enabled.',
        steps: ['Admin identity verification', 'Department mapping', 'HOD workspace access'],
      };
    }

    return {
      headline: 'Admin requests require institution verification before any console access is granted.',
      steps: ['Institution verification', 'Admin account activation', 'Control panel access'],
    };
  }

  submitAccessRequest() {
    this.requestMessage.set('');
    this.requestError.set('');

    if (!this.request.name || !this.request.loginId || !this.request.phone) {
      this.requestError.set('Please enter name, login ID, and mobile number.');
      return;
    }

    if (!this.request.password || this.request.password.length < 6) {
      this.requestError.set('Please create a password with at least 6 characters.');
      return;
    }

    if ((this.request.role === 'admin' || this.request.role === 'hod' || this.request.role === 'teacher') && !this.request.empId) {
      this.requestError.set('Employee ID is required for staff access requests.');
      return;
    }

    if (this.request.role === 'parent' && !this.request.childRollNo) {
      this.requestError.set('Child roll number is required for parent access.');
      return;
    }

    if (this.data.accounts().some(account => account.role === this.request.role && account.loginId === this.request.loginId)) {
      this.requestError.set('An account with this login ID already exists for the selected role.');
      return;
    }

    if (this.data.pendingAccessRequests().some(request => request.role === this.request.role && request.loginId === this.request.loginId)) {
      this.requestError.set('A request for this login ID is already pending review.');
      return;
    }

    this.data.addAccessRequest({
      role: this.request.role,
      loginId: this.request.loginId,
      password: this.request.password,
      name: this.request.name,
      phone: this.request.phone,
      class: this.request.class,
      section: this.request.section,
      session: this.request.session,
      teacherId: this.request.teacherId,
      dept: this.request.dept,
      empId: this.request.empId,
      childRollNo: this.request.childRollNo,
    });

    this.requestMessage.set('Request submitted successfully. Admin approval is required before login.');
    this.request = this.getBlankRequest();
  }

  closeNewUser() {
    this.showNewUser.set(false);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  private getBlankRequest() {
    const defaultClass = this.data?.classes?.()[0] || '';
    return {
      role: 'student',
      loginId: '',
      password: '',
      name: '',
      phone: '',
      class: defaultClass,
      section: this.data?.sectionsForClass?.(defaultClass)[0] || 'A',
      session: this.data?.sessions?.()[0] || '',
      teacherId: '',
      dept: this.data?.departments?.()[0] || '',
      empId: '',
      childRollNo: '',
    };
  }
}
