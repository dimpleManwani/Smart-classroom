import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Progress Reports</div>
        <div class="page-subtitle">Academic and engagement overview for your child</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{performance()?.marksAverage || 0}}%</div><div class="stat-label">Marks Average</div><div class="stat-icon">📘</div></div>
      <div class="stat-card green"><div class="stat-num">{{performance()?.assignmentsSubmitted || 0}}</div><div class="stat-label">Assignments Submitted</div><div class="stat-icon">🧾</div></div>
      <div class="stat-card gold"><div class="stat-num">{{performance()?.engagement || 0}}%</div><div class="stat-label">Engagement</div><div class="stat-icon">💬</div></div>
      <div class="stat-card red"><div class="stat-num">{{performance()?.assignmentsPending || 0}}</div><div class="stat-label">Pending Work</div><div class="stat-icon">⚠️</div></div>
    </div>
    <div class="card">
      <div class="alert alert-info">Teacher comment: keep consistent focus on assignments and class participation for stronger term results.</div>
    </div>
  `
})
export class ParentReportsComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  performance() { return this.data.getStudentPerformance(this.auth.currentUser()?.childId || ''); }
}
