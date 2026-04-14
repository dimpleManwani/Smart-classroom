import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Leave & Permissions</div>
        <div class="page-subtitle">Request leave and track approval status</div>
      </div>
      <button class="btn btn-primary" (click)="resetForm()">+ New Request</button>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card gold"><div class="stat-num">{{pendingCount()}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card green"><div class="stat-num">{{approvedCount()}}</div><div class="stat-label">Approved</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{rejectedCount()}}</div><div class="stat-label">Rejected</div><div class="stat-icon">⛔</div></div>
      <div class="stat-card blue"><div class="stat-num">{{myRequests().length}}</div><div class="stat-label">Total Requests</div><div class="stat-icon">📨</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Submit Leave Request</div>
        <div class="form-row">
          <div class="form-group"><label>From Date</label><input type="date" [(ngModel)]="form.fromDate" /></div>
          <div class="form-group"><label>To Date</label><input type="date" [(ngModel)]="form.toDate" /></div>
        </div>
        <div class="form-group">
          <label>Reason</label>
          <textarea [(ngModel)]="form.reason" placeholder="Briefly explain the purpose of leave"></textarea>
        </div>
        <div class="alert alert-success" *ngIf="success()">{{success()}}</div>
        <button class="btn btn-primary" (click)="submit()">Submit Request</button>
      </div>

      <div class="card">
        <div class="card-title">Request Timeline</div>
        <div class="alert alert-info" *ngIf="myRequests().length === 0">No leave requests submitted yet.</div>
        <div class="timeline" *ngIf="myRequests().length > 0">
          <div class="timeline-item" *ngFor="let request of myRequests()">
            <div>
              <div class="timeline-title">{{request.fromDate}} to {{request.toDate}}</div>
              <div class="timeline-meta">{{request.reason}}</div>
              <div class="timeline-meta">Submitted {{request.submittedAt}}</div>
            </div>
            <span class="badge" [class.badge-warning]="request.status === 'pending'" [class.badge-success]="request.status === 'approved'" [class.badge-danger]="request.status === 'rejected'">
              {{request.status}}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .timeline { display: grid; gap: 12px; }
    .timeline-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius2);
      background: var(--surface2);
    }
    .timeline-title { font-size: 13px; font-weight: 600; color: var(--text); }
    .timeline-meta { font-size: 12px; color: var(--text2); margin-top: 4px; }
  `]
})
export class TeacherLeaveComponent {
  success = signal('');
  form = { fromDate: today(), toDate: today(), reason: '' };

  constructor(public auth: AuthService, public data: DataService) {}

  myRequests() {
    return this.data.leaveRequests().filter(request => request.requesterId === this.auth.currentUser()?.id);
  }

  pendingCount() { return this.myRequests().filter(request => request.status === 'pending').length; }
  approvedCount() { return this.myRequests().filter(request => request.status === 'approved').length; }
  rejectedCount() { return this.myRequests().filter(request => request.status === 'rejected').length; }

  resetForm() {
    this.form = { fromDate: today(), toDate: today(), reason: '' };
    this.success.set('');
  }

  submit() {
    const user = this.auth.currentUser();
    if (!user || !this.form.reason.trim()) {
      return;
    }

    this.data.addLeaveRequest({
      requesterId: user.id,
      requesterName: user.name,
      role: 'teacher',
      fromDate: this.form.fromDate,
      toDate: this.form.toDate,
      reason: this.form.reason.trim(),
    });
    this.success.set('Leave request submitted for HOD approval.');
    this.resetForm();
    this.success.set('Leave request submitted for HOD approval.');
  }
}
