import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-student-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Leave Requests</div>
        <div class="page-subtitle">Submit academic leave requests and track approval decisions</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">New Leave Request</div>
        <div class="form-row">
          <div class="form-group"><label>From Date</label><input type="date" [(ngModel)]="form.fromDate" /></div>
          <div class="form-group"><label>To Date</label><input type="date" [(ngModel)]="form.toDate" /></div>
        </div>
        <div class="form-group">
          <label>Reason</label>
          <textarea [(ngModel)]="form.reason" placeholder="Explain why you need leave"></textarea>
        </div>
        <button class="btn btn-primary" (click)="submit()">Submit Request</button>
      </div>

      <div class="card">
        <div class="card-title">My Leave Timeline</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let item of myRequests()">
            <div>
              <div class="feature-title">{{item.fromDate}} to {{item.toDate}}</div>
              <div class="feature-meta">{{item.reason}}</div>
            </div>
            <span class="badge" [class.badge-warning]="item.status === 'pending'" [class.badge-success]="item.status === 'approved'" [class.badge-danger]="item.status === 'rejected'">
              {{item.status}}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:13px; font-weight:600; color:var(--text); }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class StudentLeaveComponent {
  form = { fromDate: today(), toDate: today(), reason: '' };
  constructor(public auth: AuthService, public data: DataService) {}
  myRequests() { return this.data.leaveRequests().filter(item => item.requesterId === this.auth.currentUser()?.id); }
  submit() {
    const user = this.auth.currentUser();
    if (!user || !this.form.reason.trim()) return;
    this.data.addLeaveRequest({
      requesterId: user.id,
      requesterName: user.name,
      role: 'student',
      fromDate: this.form.fromDate,
      toDate: this.form.toDate,
      reason: this.form.reason.trim(),
    });
    this.form = { fromDate: today(), toDate: today(), reason: '' };
  }
}
