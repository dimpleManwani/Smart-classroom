import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-roles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Roles & Permissions</div>
        <div class="page-subtitle">Control who can access campus modules and workflows</div>
      </div>
    </div>
    <div class="grid-2">
      <div class="card" *ngFor="let role of roles">
        <div class="card-title">{{role.name}}</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let access of role.access">
            <span>{{access}}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:10px; }
    .feature-row { padding-bottom:10px; border-bottom:1px solid var(--border); color:var(--text); font-size:13px; }
    .feature-row:last-child { border-bottom:none; padding-bottom:0; }
  `]
})
export class RolesComponent {
  roles = [
    { name: 'Admin', access: ['User management', 'Role control', 'Audit logs', 'Backup & restore'] },
    { name: 'HOD', access: ['Approvals', 'Timetable', 'Payroll approvals', 'Reports'] },
    { name: 'Teacher', access: ['Attendance', 'Assignments', 'Rooms', 'Lesson planner'] },
    { name: 'Student', access: ['Attendance', 'Fees', 'Assignments', 'Complaints'] },
    { name: 'Parent', access: ['Child attendance', 'Fees', 'Results', 'Progress reports'] },
  ];
}
