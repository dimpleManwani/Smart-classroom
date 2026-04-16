// src/app/teacher/teacher-dashboard.component.ts
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Welcome, {{firstName()}} 👋</div>
        <div class="page-subtitle">{{teacherData()?.type === 'full' ? 'Full-Time' : 'Part-Time'}} Faculty · ₹{{teacherData()?.salary}}/day</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{myStudents().length}}</div><div class="stat-label">My Students</div><div class="stat-icon">👨‍🎓</div></div>
      <div class="stat-card green"><div class="stat-num">{{myClasses().length}}</div><div class="stat-label">My Classes</div><div class="stat-icon">📅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{todayPeriods()}}</div><div class="stat-label">Today Periods</div><div class="stat-icon">📝</div></div>
      <div class="stat-card red"><div class="stat-num">₹{{todayEarning()}}</div><div class="stat-label">Today Earning</div><div class="stat-icon">💰</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">📅 Today's Classes</div>
        <div class="alert alert-info" *ngIf="todayClasses().length === 0">No classes scheduled today.</div>
        <div class="att-list">
          <div *ngFor="let tt of todayClasses()" class="att-item">
            <div style="width:8px;height:8px;border-radius:50%;background:var(--teal);flex-shrink:0"></div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:600">{{tt.subject}}</div>
              <div class="text-sm text-muted">{{tt.time}} · {{tt.class}} {{tt.section}} · Room {{getRoomNum(tt.roomId)}}</div>
            </div>
            <a routerLink="/teacher/attendance" class="btn btn-sm btn-primary">Attend</a>
          </div>
        </div>
        <a routerLink="/teacher/timetable" class="btn btn-secondary btn-sm mt-16">View Full Timetable</a>
      </div>

      <div class="card">
        <div class="card-title">💰 Salary Summary (Today)</div>
        <div class="flex flex-center justify-between mb-12">
          <span class="text-sm text-muted">Daily Rate</span>
          <span class="font-mono">₹{{teacherData()?.salary}}</span>
        </div>
        <div class="flex flex-center justify-between mb-8">
          <span class="text-sm text-muted">Periods Taken</span>
          <span class="font-mono">{{todayPeriods()}} / 8</span>
        </div>
        <div class="salary-bar"><div class="salary-fill" [style.width]="salaryPct()+'%'"></div></div>
        <div class="flex flex-center justify-between mt-12">
          <span class="text-sm text-muted">Today's Earning</span>
          <span class="font-mono text-success" style="font-size:18px;font-weight:700">₹{{todayEarning()}}</span>
        </div>
        <a routerLink="/teacher/salary" class="btn btn-secondary btn-sm mt-16">View Details</a>
      </div>
    </div>

    <div class="card mt-16">
      <div class="card-title">🧠 AI Faculty Copilot</div>
      <div class="text-sm text-muted mb-16">
        Check workload, class risk, timetable focus, and lesson planning signals from one assistant page.
      </div>
      <a routerLink="/teacher/ai" class="btn btn-primary btn-sm">Open AI Command Center</a>
    </div>
  `
})
export class TeacherDashboardComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  uid = computed(() => this.auth.currentUser()?.id || '');
  firstName = computed(() => this.auth.currentUser()?.name.split(' ')[0] || '');
  teacherData = computed(() => this.data.getTeacher(this.uid()));
  myStudents = computed(() => this.data.approvedStudents().filter(s => s.teacherId === this.uid()));
  myClasses = computed(() => this.data.timetable().filter(tt => tt.teacherId === this.uid() && tt.approved));
  todayDay()     { return new Date().toLocaleDateString('en-US', { weekday:'long' }); }
  todayClasses = computed(() => this.myClasses().filter(tt => tt.day === this.todayDay()));
  todayPeriods = computed(() => this.data.getTodayPeriods(this.uid()));
  todayEarning = computed(() => {
    const t = this.teacherData();
    return t ? Math.round(t.salary / 8 * this.todayPeriods()) : 0;
  });
  salaryPct = computed(() => Math.min(this.todayPeriods() / 8 * 100, 100));
  getRoomNum(id: string) { const r = this.data.getRoom(id); return r ? '#' + r.number : '?'; }
}
