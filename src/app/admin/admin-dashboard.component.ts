import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Campus Admin Console</div>
        <div class="page-subtitle">System-level control for users, permissions, backups, and campus modules</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.students().length}}</div><div class="stat-label">Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{data.teachers().length}}</div><div class="stat-label">Teachers</div><div class="stat-icon">👨‍🏫</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{feeSummary().paid}}</div><div class="stat-label">Fee Collected</div><div class="stat-icon">💳</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.totalPending()}}</div><div class="stat-label">Open Approvals</div><div class="stat-icon">⏳</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">System Modules</div>
        <div class="feature-list">
          <a class="feature-link" routerLink="/admin/users">User Management</a>
          <a class="feature-link" routerLink="/admin/roles">Roles & Permissions</a>
          <a class="feature-link" routerLink="/admin/finance">Finance & Fee Control</a>
          <a class="feature-link" routerLink="/admin/operations">Campus Operations</a>
          <a class="feature-link" routerLink="/admin/ai">Campus AI Command Center</a>
          <a class="feature-link" routerLink="/admin/structure">Academic Setup</a>
          <a class="feature-link" routerLink="/admin/audit">Audit Logs</a>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Campus Finance Snapshot</div>
        <div class="feature-list">
          <div class="feature-link">Outstanding dues: ₹{{feeSummary().due}}</div>
          <div class="feature-link">Scholarships granted: ₹{{feeSummary().scholarship}}</div>
          <div class="feature-link">Fully paid records: {{feeSummary().paidCount}}</div>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-24">
      <div class="card">
        <div class="card-title">Approval Queue</div>
        <div class="feature-list">
          <div class="feature-link">Pending students: {{data.pendingStudents().length}}</div>
          <div class="feature-link">Pending teachers: {{data.pendingTeachers().length}}</div>
          <div class="feature-link">Pending leaves: {{data.pendingLeaves().length}}</div>
          <div class="feature-link">Pending salary approvals: {{data.pendingSalary().length}}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Quick Actions</div>
        <div class="feature-list">
          <a class="feature-link" routerLink="/admin/finance">Review fee dues and reminders</a>
          <a class="feature-link" routerLink="/admin/users">Approve accounts and update access</a>
          <a class="feature-link" routerLink="/admin/operations">Watch campus services</a>
          <a class="feature-link" routerLink="/admin/ai">Open AI assistant</a>
          <a class="feature-link" routerLink="/admin/backup">Download backup snapshot</a>
          <a class="feature-link" routerLink="/admin/settings">Adjust portal settings</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display: grid; gap: 12px; }
    .feature-link {
      display: block;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,.03);
      color: var(--text);
      text-decoration: none;
    }
  `]
})
export class AdminDashboardComponent {
  constructor(public data: DataService) {}
  feeSummary = computed(() => this.data.getFeeCollectionSummary());
}
