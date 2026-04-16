import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Parent Dashboard</div>
        <div class="page-subtitle">Track attendance, fees, and performance for {{child()?.name}}</div>
      </div>
    </div>

    <div class="grid-4 mb-24" *ngIf="child()">
      <div class="stat-card blue"><div class="stat-num">{{attendance().rate}}%</div><div class="stat-label">Attendance</div><div class="stat-icon">📊</div></div>
      <div class="stat-card green"><div class="stat-num">{{performance()?.marksAverage || 0}}%</div><div class="stat-label">Average Marks</div><div class="stat-icon">🏅</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{fees().due}}</div><div class="stat-label">Fee Due</div><div class="stat-icon">💳</div></div>
      <div class="stat-card red"><div class="stat-num">{{announcements().length}}</div><div class="stat-label">Notices</div><div class="stat-icon">📢</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Child Snapshot</div>
        <div class="feature-row"><span>Name</span><b>{{child()?.name}}</b></div>
        <div class="feature-row"><span>Class</span><b>{{child()?.class}} {{child()?.section}}</b></div>
        <div class="feature-row"><span>Assignments Pending</span><b>{{performance()?.assignmentsPending || 0}}</b></div>
        <div class="feature-row"><span>Engagement Score</span><b>{{performance()?.engagement || 0}}%</b></div>
        <div class="feature-row"><span>Upcoming Exams</span><b>{{upcomingExams().length}}</b></div>
      </div>
      <div class="card">
        <div class="card-title">Quick Access</div>
        <div class="quick-links">
          <a routerLink="/parent/attendance" class="btn btn-secondary">Child Attendance</a>
          <a routerLink="/parent/timetable" class="btn btn-secondary">Timetable</a>
          <a routerLink="/parent/fees" class="btn btn-secondary">Fee Status</a>
          <a routerLink="/parent/results" class="btn btn-secondary">Marks & Results</a>
          <a routerLink="/parent/ai" class="btn btn-secondary">AI Assistant</a>
          <a routerLink="/parent/reports" class="btn btn-primary">Progress Reports</a>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-16">
      <div class="card">
        <div class="card-title">Fee Reminder</div>
        <div class="alert" [class.alert-warning]="fees().due > 0" [class.alert-success]="fees().due === 0">
          {{fees().due > 0 ? 'Pending campus fee of ₹' + fees().due + ' should be cleared before the due date.' : 'All current fee records are clear.'}}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Upcoming Exam Window</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let exam of upcomingExams().slice(0, 3)">
            <span>{{exam.subject}}</span>
            <b>{{exam.date}}</b>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:10px; }
    .feature-row {
      display:flex;
      justify-content:space-between;
      padding:12px 0;
      border-bottom:1px solid var(--border);
      color:var(--text);
    }
    .feature-row:last-child { border-bottom:none; }
    .quick-links { display:flex; gap:12px; flex-wrap:wrap; }
  `]
})
export class ParentDashboardComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  child = computed(() => {
    const childId = this.auth.currentUser()?.childId;
    return childId ? this.data.getStudent(childId) : null;
  });

  attendance = computed(() => this.child() ? this.data.getAttendanceStats(this.child()!.id) : { present: 0, absent: 0, total: 0, rate: 0 });

  performance = computed(() => this.child() ? this.data.getStudentPerformance(this.child()!.id) : null);

  fees = computed(() => this.child() ? this.data.getFeeSummary(this.child()!.id) : { total: 0, paid: 0, due: 0, recordsCount: 0 });

  announcements = computed(() => this.data.announcements().filter(item => item.to === 'all' || item.to === 'students'));

  upcomingExams = computed(() => {
    const child = this.child();
    return child ? this.data.getUpcomingExamsFor(child.class, child.section) : [];
  });
}
