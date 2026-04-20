import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">{{data.institutionProfile().name}}</div>
        <div class="page-subtitle">Admin control center for institution setup, approvals, alerts, finance, and access governance</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.approvedStudents().length}}</div><div class="stat-label">Approved Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{data.approvedTeachers().length}}</div><div class="stat-label">Approved Teachers</div><div class="stat-icon">👨‍🏫</div></div>
      <div class="stat-card gold"><div class="stat-num">{{activeAccounts()}}</div><div class="stat-label">Active Accounts</div><div class="stat-icon">🪪</div></div>
      <div class="stat-card red"><div class="stat-num">{{approvalItems().length}}</div><div class="stat-label">Open Approvals</div><div class="stat-icon">⏳</div></div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card hero-card">
        <div class="hero-kicker">Live Campus Snapshot</div>
        <div class="hero-title">{{data.institutionProfile().shortName}} Operations</div>
        <div class="hero-copy">Academic approvals, finance follow-ups, complaints, and service operations are connected in one control center.</div>
        <div class="hero-metrics">
          <div><span>Admissions Pending</span><strong>{{data.pendingAdmissions().length}}</strong></div>
          <div><span>Fee Due</span><strong>₹{{feeDue()}}</strong></div>
          <div><span>Open Complaints</span><strong>{{openComplaints()}}</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Campus Timeline</div>
        <div class="timeline-list">
          <div class="timeline-item" *ngFor="let item of timeline()">
            <div class="timeline-dot"></div>
            <div>
              <div class="timeline-title">{{item.title}}</div>
              <div class="timeline-copy">{{item.body}}</div>
              <div class="timeline-meta">{{item.sentAt}}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Institution Profile</div>
        <div class="alert alert-success" *ngIf="profileMessage()">{{profileMessage()}}</div>
        <div class="form-row">
          <div class="form-group">
            <label>Institution Name</label>
            <input [(ngModel)]="profileDraft.name" placeholder="Institution name" />
          </div>
          <div class="form-group">
            <label>Short Name</label>
            <input [(ngModel)]="profileDraft.shortName" placeholder="Short name" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Code</label>
            <input [(ngModel)]="profileDraft.code" placeholder="Institution code" />
          </div>
          <div class="form-group">
            <label>City</label>
            <input [(ngModel)]="profileDraft.city" placeholder="City" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email</label>
            <input [(ngModel)]="profileDraft.email" placeholder="Official email" />
          </div>
          <div class="form-group">
            <label>Phone</label>
            <input [(ngModel)]="profileDraft.phone" placeholder="Official phone" />
          </div>
        </div>
        <div class="flex justify-end">
          <button class="btn btn-primary" (click)="saveProfile()">Save Profile</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Broadcast System Alert</div>
        <div class="alert alert-success" *ngIf="alertMessage()">{{alertMessage()}}</div>
        <div class="form-group">
          <label>Audience</label>
          <select [(ngModel)]="alertDraft.audience">
            <option *ngFor="let audience of broadcastAudiences()" [value]="audience">{{audience}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Title</label>
          <input [(ngModel)]="alertDraft.title" placeholder="Alert title" />
        </div>
        <div class="form-group">
          <label>Message</label>
          <textarea [(ngModel)]="alertDraft.body" placeholder="Write the institution-wide message"></textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Type</label>
            <select [(ngModel)]="alertDraft.type">
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="danger">Critical</option>
            </select>
          </div>
          <div class="form-group">
            <label>Portal Mode</label>
            <div class="chip status-chip">{{data.portalSettings().maintenanceMode ? 'Maintenance On' : 'Maintenance Off'}}</div>
          </div>
        </div>
        <div class="flex justify-end">
          <button class="btn btn-primary" (click)="sendAlert()">Publish Alert</button>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-24">
      <div class="card">
        <div class="card-title">Approval Queue</div>
        <div class="alert alert-info" *ngIf="approvalItems().length === 0">No pending approvals right now.</div>
        <div class="approval-list" *ngIf="approvalItems().length > 0">
          <div class="approval-item" *ngFor="let item of approvalItems().slice(0, 8)">
            <div>
              <div class="approval-heading">{{item.title}}</div>
              <div class="approval-meta">{{item.meta}}</div>
            </div>
            <div class="flex gap-8 flex-wrap">
              <button class="btn btn-sm btn-success" (click)="item.approve()">Approve</button>
              <button class="btn btn-sm btn-danger" (click)="item.reject()">Reject</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Admin Actions</div>
        <div class="feature-list">
          <a class="feature-link" routerLink="/admin/users">Create or remove campus users</a>
          <a class="feature-link" routerLink="/admin/finance">Review fee dues and scholarships</a>
          <a class="feature-link" routerLink="/admin/structure">Manage courses, sessions, sections, and subjects</a>
          <a class="feature-link" routerLink="/admin/operations">Monitor complaints, hostel, transport, and certificates</a>
          <a class="feature-link" routerLink="/admin/settings">Update live portal settings</a>
          <a class="feature-link" routerLink="/admin/backup">Download full system backup</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display: grid; gap: 12px; }
    .feature-link, .approval-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,.03);
      color: var(--text);
      text-decoration: none;
    }
    .approval-list { display:grid; gap:12px; }
    .approval-heading { font-size: 14px; font-weight: 700; color: var(--text); }
    .approval-meta { margin-top: 4px; font-size: 12px; color: var(--text2); }
    .status-chip { margin-top: 10px; }
    .hero-card { position: relative; overflow: hidden; }
    .hero-kicker { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--info); margin-bottom: 12px; }
    .hero-title { font-size: 28px; line-height: 1.1; font-weight: 800; color: var(--text); max-width: 12ch; }
    .hero-copy { margin-top: 12px; color: var(--text2); line-height: 1.7; max-width: 58ch; }
    .hero-metrics { display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 18px; }
    .hero-metrics div { padding: 12px; border:1px solid var(--border); border-radius: 16px; background: rgba(255,255,255,.03); }
    .hero-metrics span { display:block; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--text3); margin-bottom: 6px; }
    .hero-metrics strong { font-size: 18px; color: var(--text); }
    .timeline-list { display:grid; gap: 14px; }
    .timeline-item { display:grid; grid-template-columns: 18px 1fr; gap: 12px; }
    .timeline-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--gradient-main); margin-top: 6px; box-shadow: 0 0 0 4px rgba(255,255,255,.04); }
    .timeline-title { font-size: 14px; font-weight: 700; color: var(--text); }
    .timeline-copy, .timeline-meta { margin-top: 4px; font-size: 12px; color: var(--text2); }
    @media (max-width: 720px) {
      .feature-link, .approval-item {
        flex-direction: column;
        align-items: flex-start;
      }
      .hero-title { font-size: 22px; }
      .hero-metrics { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminDashboardComponent {
  profileMessage = signal('');
  alertMessage = signal('');
  profileDraft = { ...this.data.institutionProfile() };
  alertDraft: { title: string; body: string; audience: string; type: 'info' | 'warning' | 'success' | 'danger' } = {
    title: '',
    body: '',
    audience: 'all',
    type: 'info',
  };

  constructor(public data: DataService) {}

  activeAccounts = computed(() => this.data.accounts().filter(item => item.active).length);
  feeDue = computed(() => this.data.getFeeCollectionSummary().due);
  openComplaints = computed(() => this.data.complaints().filter(item => item.status !== 'resolved').length);
  timeline = computed(() => this.data.notifications().slice(0, 5));
  approvalItems = computed(() => ([
    ...this.data.pendingAdmissions().map(application => ({
      id: application.id,
      title: 'Admission application pending',
      meta: `${application.name} · ${application.preferredCourse} ${application.preferredSection}`,
      approve: () => this.data.approveAdmissionApplication(application.id),
      reject: () => this.data.rejectAdmissionApplication(application.id),
    })),
    ...this.data.pendingAccessRequests().map(request => ({
      id: request.id,
      title: `${request.role.toUpperCase()} access request`,
      meta: `${request.name} · ${request.loginId}`,
      approve: () => this.data.approveAccessRequest(request.id),
      reject: () => this.data.rejectAccessRequest(request.id),
    })),
    ...this.data.pendingLeaves().map(request => ({
      id: request.id,
      title: `${request.role.toUpperCase()} leave request`,
      meta: `${request.requesterName} · ${request.fromDate} to ${request.toDate}`,
      approve: () => this.data.approveLeave(request.id, 'Approved by Admin'),
      reject: () => this.data.rejectLeave(request.id, 'Rejected by Admin'),
    })),
    ...this.data.pendingSalary().map(record => ({
      id: record.id,
      title: 'Salary approval pending',
      meta: `${this.data.getTeacher(record.teacherId)?.name || 'Faculty'} · ₹${record.salary}`,
      approve: () => this.data.approveSalary(record.id),
      reject: () => this.data.rejectSalary(record.id),
    })),
  ]));

  broadcastAudiences = computed(() => ['all', 'teachers', 'students', ...this.data.classes().map(cls => `${cls} students`)]);

  saveProfile() {
    this.data.updateInstitutionProfile(this.profileDraft);
    this.profileMessage.set('Institution profile updated.');
  }

  sendAlert() {
    if (!this.alertDraft.title.trim() || !this.alertDraft.body.trim()) {
      this.alertMessage.set('Enter both a title and message to publish the alert.');
      return;
    }
    this.data.addNotification({
      title: this.alertDraft.title.trim(),
      body: this.alertDraft.body.trim(),
      audience: this.alertDraft.audience,
      type: this.alertDraft.type,
      fromName: this.data.institutionProfile().shortName || 'Admin Office',
    });
    this.alertDraft = { title: '', body: '', audience: 'all', type: 'info' };
    this.alertMessage.set('System alert published successfully.');
  }
}
