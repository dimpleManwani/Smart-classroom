import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Child Attendance</div>
        <div class="page-subtitle">Track present, absent, and attendance rate for your child</div>
      </div>
    </div>

    <div class="grid-3 mb-24">
      <div class="stat-card green"><div class="stat-num">{{stats().present}}</div><div class="stat-label">Present</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{stats().absent}}</div><div class="stat-label">Absent</div><div class="stat-icon">❌</div></div>
      <div class="stat-card blue"><div class="stat-num">{{stats().rate}}%</div><div class="stat-label">Attendance Rate</div><div class="stat-icon">📊</div></div>
    </div>

    <div class="card">
      <div class="alert" [class.alert-danger]="stats().rate < 75" [class.alert-success]="stats().rate >= 75">
        {{stats().rate < 75 ? 'Attendance is below the recommended threshold.' : 'Attendance is healthy and on track.'}}
      </div>
    </div>
  `
})
export class ParentAttendanceComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  stats() {
    const childId = this.auth.currentUser()?.childId || '';
    return this.data.getAttendanceStats(childId);
  }
}
