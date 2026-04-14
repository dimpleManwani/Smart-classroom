import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-leaves',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Leave & Permission Approvals</div>
        <div class="page-subtitle">Track teacher and student leave requests with approval status</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card gold"><div class="stat-num">{{pending().length}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card green"><div class="stat-num">{{approved().length}}</div><div class="stat-label">Approved</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{rejected().length}}</div><div class="stat-label">Rejected</div><div class="stat-icon">⛔</div></div>
      <div class="stat-card blue"><div class="stat-num">{{teacherPendingCount()}}</div><div class="stat-label">Teacher Requests</div><div class="stat-icon">👨‍🏫</div></div>
    </div>

    <div class="card mb-24">
      <div class="card-title">Pending Requests</div>
      <div class="alert alert-success" *ngIf="pending().length === 0">No leave approvals are pending right now.</div>
      <div class="request-list" *ngIf="pending().length > 0">
        <div class="request-card" *ngFor="let request of pending()">
          <div class="request-main">
            <div class="request-title">{{request.requesterName}}</div>
            <div class="request-meta">{{request.role | titlecase}} • {{request.fromDate}} to {{request.toDate}}</div>
            <div class="request-reason">{{request.reason}}</div>
          </div>
          <div class="flex gap-8">
            <button class="btn btn-sm btn-success" (click)="data.approveLeave(request.id, 'Approved by HOD')">Approve</button>
            <button class="btn btn-sm btn-danger" (click)="data.rejectLeave(request.id, 'Rejected by HOD')">Reject</button>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">All Requests</div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th><th>Duration</th><th>Reason</th><th>Status</th><th>Review</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let request of data.leaveRequests()">
              <td>{{request.requesterName}}</td>
              <td>{{request.role | titlecase}}</td>
              <td>{{request.fromDate}} to {{request.toDate}}</td>
              <td>{{request.reason}}</td>
              <td>
                <span class="badge" [class.badge-warning]="request.status === 'pending'" [class.badge-success]="request.status === 'approved'" [class.badge-danger]="request.status === 'rejected'">
                  {{request.status}}
                </span>
              </td>
              <td>{{request.reviewerNote || 'Awaiting review'}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .request-list { display: grid; gap: 12px; }
    .request-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 14px;
      border: 1px solid var(--border);
      border-radius: var(--radius2);
      background: var(--surface2);
    }
    .request-title { font-size: 14px; font-weight: 600; color: var(--text); }
    .request-meta, .request-reason { margin-top: 4px; font-size: 12px; color: var(--text2); }
  `]
})
export class LeavesComponent {
  constructor(public data: DataService) {}

  pending() { return this.data.leaveRequests().filter(request => request.status === 'pending'); }
  approved() { return this.data.leaveRequests().filter(request => request.status === 'approved'); }
  rejected() { return this.data.leaveRequests().filter(request => request.status === 'rejected'); }
  teacherPendingCount() { return this.pending().filter(request => request.role === 'teacher').length; }
}
