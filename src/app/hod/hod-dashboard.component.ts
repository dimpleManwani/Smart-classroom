// src/app/hod/hod-dashboard.component.ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService, initials, avatarColor, today, nowStr } from '../shared/services/data.service';
import { AuthService } from '../shared/services/auth.service';
import { AcademicAnalyticsService } from '../shared/services/academic-analytics.service';

@Component({
  selector: 'app-hod-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero-panel mb-24">
      <div class="hero-copy">
        <div class="eyebrow">Department command center</div>
        <div class="page-title">Welcome, Dr. Sharma</div>
        <div class="page-subtitle">Head of Department · Computer Science · {{dateStr}}</div>
        <p class="hero-text">
          Track approvals, room utilization, timetable health, and academic risk from one premium operations dashboard.
        </p>
        <div class="hero-actions">
          <button class="btn btn-secondary" (click)="showAddTeacher()">+ Add Teacher</button>
          <button class="btn btn-primary" (click)="showAddStudent()">+ Add Student</button>
        </div>
      </div>
      <div class="hero-metrics">
        <div class="spotlight-card">
          <div class="spotlight-label">Department Health</div>
          <div class="spotlight-value">{{kpis().avgCoverage}}%</div>
          <div class="spotlight-meta">Coverage across active classes</div>
        </div>
        <div class="spotlight-grid">
          <div class="mini-metric">
            <span>{{kpis().roomUsage}}%</span>
            <small>Room usage</small>
          </div>
          <div class="mini-metric">
            <span>{{kpis().pendingApprovals}}</span>
            <small>Open approvals</small>
          </div>
          <div class="mini-metric">
            <span>{{teacherInsights().length}}</span>
            <small>Faculty insights</small>
          </div>
          <div class="mini-metric">
            <span>{{atRiskStudents().length}}</span>
            <small>Risk alerts</small>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <div class="grid-4 mb-24">
      <div class="stat-card blue">
        <div class="stat-num">{{kpis().totalStudents}}</div>
        <div class="stat-label">Total Students</div>
        <div class="stat-icon">👨‍🎓</div>
      </div>
      <div class="stat-card green">
        <div class="stat-num">{{kpis().totalTeachers}}</div>
        <div class="stat-label">Total Teachers</div>
        <div class="stat-icon">👨‍🏫</div>
      </div>
      <div class="stat-card red">
        <div class="stat-num">{{kpis().pendingApprovals}}</div>
        <div class="stat-label">Pending Approvals</div>
        <div class="stat-icon">⏳</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-num">{{kpis().avgCoverage}}%</div>
        <div class="stat-label">Class Coverage</div>
        <div class="stat-icon">📢</div>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <!-- Pending -->
      <div class="card">
        <div class="card-title">⏳ Pending Approvals</div>
        <div class="alert alert-warning" *ngIf="data.pendingStudents().length > 0">
          {{data.pendingStudents().length}} student registrations await approval
        </div>
        <div class="alert alert-info" *ngIf="data.pendingTeachers().length > 0">
          {{data.pendingTeachers().length}} teacher applications await approval
        </div>
        <div class="alert alert-warning" *ngIf="data.pendingSalary().length > 0">
          {{data.pendingSalary().length}} salary submissions need review
        </div>
        <div class="alert alert-info" *ngIf="data.pendingTT().length > 0">
          {{data.pendingTT().length}} timetable entries need approval
        </div>
        <div class="alert alert-warning" *ngIf="data.pendingLeaves().length > 0">
          {{data.pendingLeaves().length}} leave requests are waiting for review
        </div>
        <div class="alert alert-success" *ngIf="data.totalPending() === 0">
          ✅ All approvals are up to date!
        </div>
        <a routerLink="/hod/admissions" class="btn btn-primary btn-sm mt-8">View All Approvals</a>
      </div>

      <!-- Class Distribution -->
      <div class="card">
        <div class="card-title">📊 Class Distribution</div>
        <div *ngFor="let cls of data.classes()" style="margin-bottom:12px">
          <div class="flex flex-center justify-between mb-4">
            <span style="font-size:13px">{{cls}}</span>
            <span class="text-sm text-muted">{{countClass(cls)}} students</span>
          </div>
          <div class="progress">
            <div class="progress-bar" [style.width]="classPercent(cls)+'%'" style="background:var(--highlight)"></div>
          </div>
        </div>
        <a routerLink="/hod/students" class="btn btn-secondary btn-sm mt-8">View Students</a>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">🚨 Department Alerts</div>
        <div class="alert" *ngFor="let alert of alerts()" [class.alert-danger]="alert.tone === 'danger'" [class.alert-warning]="alert.tone === 'warning'" [class.alert-info]="alert.tone === 'info'" [class.alert-success]="alert.tone === 'success'">
          <div>
            <div style="font-weight:600">{{alert.title}}</div>
            <div>{{alert.body}}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">🏛️ Operations Snapshot</div>
        <div class="metric-row">
          <span>Room Usage</span>
          <b>{{kpis().roomUsage}}%</b>
        </div>
        <div class="metric-row">
          <span>Approved Room Requests</span>
          <b>{{kpis().approvedRoomRequests}}</b>
        </div>
        <div class="metric-row">
          <span>Pending Leaves</span>
          <b>{{kpis().pendingLeaves}}</b>
        </div>
        <div class="metric-row">
          <span>Active Announcements</span>
          <b>{{kpis().activeAnnouncements}}</b>
        </div>
        <a routerLink="/hod/leaves" class="btn btn-secondary btn-sm mt-16">Open Leave Center</a>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">⚠️ At-Risk Students</div>
        <div class="risk-item" *ngFor="let item of atRiskStudents()">
          <div>
            <div class="risk-name">{{item.student.name}}</div>
            <div class="risk-meta">{{item.student.class}} {{item.student.section}} · Attendance {{item.attendanceRate}}% · Marks {{item.marksAverage}}%</div>
          </div>
          <span class="badge" [class.badge-danger]="item.level === 'high'" [class.badge-warning]="item.level === 'medium'" [class.badge-info]="item.level === 'low'">
            {{item.level}}
          </span>
        </div>
      </div>

      <div class="card">
        <div class="card-title">👨‍🏫 Teacher Insights</div>
        <div class="risk-item" *ngFor="let insight of teacherInsights()">
          <div>
            <div class="risk-name">{{insight.teacher.name}}</div>
            <div class="risk-meta">{{insight.assignedPeriods}} periods · Completion {{insight.classesCompleted}}% · Punctuality {{insight.punctuality}}%</div>
          </div>
          <span class="badge" [class.badge-danger]="insight.loadStatus === 'overloaded'" [class.badge-success]="insight.loadStatus === 'balanced'" [class.badge-gray]="insight.loadStatus === 'underused'">
            {{insight.loadStatus}}
          </span>
        </div>
      </div>
    </div>

    <!-- Announcements -->
    <div class="card">
      <div class="card-title flex justify-between">
        <span>📅 Recent Announcements</span>
        <button class="btn btn-sm btn-primary" (click)="showAddAnnouncement()">+ New</button>
      </div>
      <div *ngFor="let an of data.announcements().slice(0,3)" class="ann-card">
        <div class="ann-header">
          <div class="ann-avatar" [style.background]="avatarColor(an.fromName)+'22'" [style.color]="roleColor(an.role)">
            {{initials(an.fromName)}}
          </div>
          <div>
            <div class="ann-author">{{an.fromName}} <span *ngIf="an.pinned">📌</span></div>
            <div class="ann-time">{{an.role.toUpperCase()}} · To: {{an.to}} · {{an.date}}</div>
          </div>
        </div>
        <div class="ann-title">{{an.title}}</div>
        <div class="ann-body">{{an.body}}</div>
      </div>
    </div>

    <!-- ADD STUDENT MODAL -->
    <div class="modal-overlay" *ngIf="showStudentModal()" (click)="closeModals()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-title">+ Add Student</div>
          <button class="modal-close" (click)="closeModals()">✕</button>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Roll Number</label><input [(ngModel)]="ns.rollNo" placeholder="MCA2024010" /></div>
          <div class="form-group"><label>Full Name</label><input [(ngModel)]="ns.name" placeholder="Student Name" /></div>
        </div>
        <div class="form-row-3">
          <div class="form-group"><label>Class</label>
            <select [(ngModel)]="ns.class"><option *ngFor="let c of data.classes()" [value]="c">{{c}}</option></select>
          </div>
          <div class="form-group"><label>Section</label>
            <select [(ngModel)]="ns.section"><option *ngFor="let section of data.sectionsForClass(ns.class)" [value]="section">{{section}}</option></select>
          </div>
          <div class="form-group"><label>Session</label>
            <select [(ngModel)]="ns.session"><option *ngFor="let s of data.sessions()" [value]="s">{{s}}</option></select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Mobile Number</label><input [(ngModel)]="ns.phone" placeholder="9876543210" /></div>
          <div class="form-group"><label>Assign Teacher</label>
            <select [(ngModel)]="ns.teacherId">
              <option value="">None</option>
              <option *ngFor="let t of data.approvedTeachers()" [value]="t.id">{{t.name}}</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModals()">Cancel</button>
          <button class="btn btn-primary" (click)="addStudent()">Add Student</button>
        </div>
      </div>
    </div>

    <!-- ADD TEACHER MODAL -->
    <div class="modal-overlay" *ngIf="showTeacherModal()" (click)="closeModals()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-title">+ Add Teacher</div>
          <button class="modal-close" (click)="closeModals()">✕</button>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Full Name</label><input [(ngModel)]="nt.name" placeholder="Prof. Name" /></div>
          <div class="form-group"><label>Employee ID</label><input [(ngModel)]="nt.empId" placeholder="EMP105" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Email</label><input [(ngModel)]="nt.email" type="email" placeholder="teacher@school.com" /></div>
          <div class="form-group"><label>Phone</label><input [(ngModel)]="nt.phone" placeholder="9876543210" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Type</label>
            <select [(ngModel)]="nt.type" (change)="onTypeChange()">
              <option value="full">Full-Time</option><option value="part">Part-Time</option>
            </select>
          </div>
          <div class="form-group"><label>Daily Salary (₹)</label><input [(ngModel)]="nt.salary" type="number" /></div>
        </div>
        <div class="form-group"><label>Subjects (Ctrl+click to multi-select)</label>
          <select multiple style="height:100px" (change)="onSubjectSelect($event)">
            <option *ngFor="let s of data.subjects()" [value]="s">{{s}}</option>
          </select>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModals()">Cancel</button>
          <button class="btn btn-primary" (click)="addTeacher()">Add Teacher</button>
        </div>
      </div>
    </div>

    <!-- ADD ANNOUNCEMENT MODAL -->
    <div class="modal-overlay" *ngIf="showAnnModal()" (click)="closeModals()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="modal-title">📢 New Announcement</div>
          <button class="modal-close" (click)="closeModals()">✕</button>
        </div>
        <div class="form-group"><label>Title</label><input [(ngModel)]="na.title" placeholder="Announcement title" /></div>
        <div class="form-group"><label>Message</label><textarea [(ngModel)]="na.body" placeholder="Write your announcement..."></textarea></div>
        <div class="form-row">
          <div class="form-group"><label>Target Audience</label>
            <select [(ngModel)]="na.to">
              <option *ngFor="let t of data.announcementTargets('hod')" [value]="t">{{t}}</option>
            </select>
          </div>
          <div class="form-group"><label>Pin Announcement</label>
            <select [(ngModel)]="na.pinned">
              <option [ngValue]="false">No</option><option [ngValue]="true">Yes</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="closeModals()">Cancel</button>
          <button class="btn btn-primary" (click)="addAnnouncement()">Post Announcement</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hero-panel {
      display: grid;
      grid-template-columns: 1.35fr .9fr;
      gap: 18px;
      padding: 28px;
      border: 1px solid var(--border2);
      border-radius: 30px;
      background:
        radial-gradient(circle at top right, rgba(255, 107, 87, 0.16), transparent 28%),
        radial-gradient(circle at left bottom, rgba(87, 199, 255, 0.14), transparent 26%),
        linear-gradient(135deg, rgba(19, 36, 62, 0.94) 0%, rgba(7, 18, 35, 0.98) 100%);
      box-shadow: var(--shadow);
    }
    .eyebrow {
      width: fit-content;
      margin-bottom: 14px;
      padding: 8px 12px;
      border-radius: 999px;
      background: rgba(255,255,255,.06);
      border: 1px solid var(--border2);
      color: var(--text2);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: .12em;
    }
    .hero-text {
      max-width: 56ch;
      margin-top: 14px;
      color: var(--text2);
      line-height: 1.7;
      font-size: 14px;
    }
    .hero-actions {
      display: flex;
      gap: 10px;
      margin-top: 22px;
      flex-wrap: wrap;
    }
    .hero-metrics {
      display: grid;
      gap: 14px;
    }
    .spotlight-card {
      padding: 22px;
      border-radius: 24px;
      background: linear-gradient(135deg, rgba(255, 107, 87, 0.18) 0%, rgba(87, 199, 255, 0.12) 100%);
      border: 1px solid rgba(255,255,255,.1);
    }
    .spotlight-label {
      color: var(--text2);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: .08em;
    }
    .spotlight-value {
      margin-top: 8px;
      font-size: 46px;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.05em;
      color: var(--text);
    }
    .spotlight-meta {
      margin-top: 10px;
      color: var(--text2);
      font-size: 13px;
    }
    .spotlight-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .mini-metric {
      padding: 18px;
      border-radius: 20px;
      background: rgba(255,255,255,.04);
      border: 1px solid var(--border);
    }
    .mini-metric span {
      display: block;
      font-size: 26px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: -0.03em;
    }
    .mini-metric small {
      display: block;
      margin-top: 6px;
      color: var(--text2);
      font-size: 12px;
    }
    .metric-row, .risk-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--border);
    }
    .metric-row:last-child, .risk-item:last-child { border-bottom: none; }
    .risk-name { font-size: 13px; font-weight: 600; color: var(--text); }
    .risk-meta { margin-top: 4px; font-size: 12px; color: var(--text2); }
    @media (max-width: 900px) {
      .hero-panel { grid-template-columns: 1fr; }
      .spotlight-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 640px) {
      .spotlight-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HodDashboardComponent {
  initials = initials;
  avatarColor = avatarColor;
  dateStr = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  showStudentModal = signal(false);
  showTeacherModal = signal(false);
  showAnnModal     = signal(false);

  ns: any = { rollNo:'', name:'', class:'', section:'A', session:'', teacherId:'', phone:'', status:'approved' };
  nt: any = { name:'', empId:'', email:'', phone:'', dept:'Computer Science', type:'full', salary:3200, subjects:[], status:'approved' };
  na: any = { title:'', body:'', to:'all', pinned:false };

  constructor(public data: DataService, public auth: AuthService, private analytics: AcademicAnalyticsService) {}

  approvedStudents = computed(() => this.data.approvedStudents());
  studentCountByClass = computed(() =>
    this.data.classes().reduce((acc, cls) => ({ ...acc, [cls]: this.approvedStudents().filter(s => s.class === cls).length }), {} as Record<string, number>)
  );
  kpis = computed(() => this.analytics.getHodKpis());
  alerts = computed(() => this.analytics.getDepartmentAlerts());
  atRiskStudents = computed(() => this.analytics.getAtRiskStudents());
  teacherInsights = computed(() => this.analytics.getTeacherInsights());

  countClass(cls: string) { return this.studentCountByClass()[cls] || 0; }
  classPercent(cls: string) {
    const total = this.approvedStudents().length;
    return total > 0 ? Math.round(this.countClass(cls) / total * 100) : 0;
  }
  roleColor(role: string) { return role==='hod' ? 'var(--highlight)' : role==='teacher' ? 'var(--info)' : 'var(--success)'; }

  showAddStudent()    {
    const defaultClass = this.data.classes()[0] || '';
    this.ns = { rollNo:'', name:'', class: defaultClass, section: this.data.sectionsForClass(defaultClass)[0] || 'A', session: this.data.sessions()[0] || '', teacherId:'', phone:'', status:'approved' };
    this.showStudentModal.set(true);
  }
  showAddTeacher()    { this.nt = { name:'', empId:'', email:'', phone:'', dept:'Computer Science', type:'full', salary:3200, subjects:[], status:'approved' }; this.showTeacherModal.set(true); }
  showAddAnnouncement(){ this.na = { title:'', body:'', to:'all', pinned:false }; this.showAnnModal.set(true); }
  closeModals()       { this.showStudentModal.set(false); this.showTeacherModal.set(false); this.showAnnModal.set(false); }

  onTypeChange() { this.nt.salary = this.nt.type === 'full' ? 3200 : 1800; }

  onSubjectSelect(e: Event) {
    const sel = e.target as HTMLSelectElement;
    this.nt.subjects = Array.from(sel.selectedOptions).map(o => o.value);
  }

  addStudent() {
    if (!this.ns.rollNo || !this.ns.name) { alert('Roll No and Name are required'); return; }
    this.data.addStudent(this.ns); this.closeModals();
  }
  addTeacher() {
    if (!this.nt.name || !this.nt.empId) { alert('Name and Emp ID are required'); return; }
    this.data.addTeacher(this.nt); this.closeModals();
  }
  addAnnouncement() {
    if (!this.na.title || !this.na.body) { alert('Title and message required'); return; }
    const u = this.auth.currentUser()!;
    this.data.addAnnouncement({ ...this.na, from: u.id, fromName: u.name, role: u.role, date: nowStr() });
    this.closeModals();
  }
}
