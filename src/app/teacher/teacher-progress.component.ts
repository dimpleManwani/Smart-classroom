import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Class Progress</div>
        <div class="page-subtitle">Track academic delivery, class groups, and syllabus momentum</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{summary().totalPeriods}}</div><div class="stat-label">Approved Periods</div><div class="stat-icon">📅</div></div>
      <div class="stat-card green"><div class="stat-num">{{summary().classesHandled}}</div><div class="stat-label">Class Groups</div><div class="stat-icon">👥</div></div>
      <div class="stat-card gold"><div class="stat-num">{{summary().subjects}}</div><div class="stat-label">Subjects</div><div class="stat-icon">📚</div></div>
      <div class="stat-card red"><div class="stat-num">{{attendanceRisk()}}</div><div class="stat-label">Students Below 75%</div><div class="stat-icon">⚠️</div></div>
    </div>

    <div class="card">
      <div class="card-title">Class Performance Watchlist</div>
      <div class="feature-list">
        <div class="feature-row" *ngFor="let student of myStudents()">
          <div>
            <div class="feature-title">{{student.name}}</div>
            <div class="feature-meta">{{student.class}} {{student.section}} · Attendance {{data.getAttendanceStats(student.id).rate}}%</div>
          </div>
          <span class="badge" [class.badge-danger]="data.getAttendanceStats(student.id).rate < 75" [class.badge-success]="data.getAttendanceStats(student.id).rate >= 75">
            {{data.getAttendanceStats(student.id).rate < 75 ? 'Intervention' : 'On Track'}}
          </span>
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
export class TeacherProgressComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  summary() { return this.data.getTeacherClassSummary(this.auth.currentUser()?.id || ''); }
  myStudents() { return this.data.approvedStudents().filter(item => item.teacherId === this.auth.currentUser()?.id); }
  attendanceRisk() { return this.myStudents().filter(item => this.data.getAttendanceStats(item.id).rate < 75).length; }
}
