// src/app/teacher/teacher-salary.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-salary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header"><div><div class="page-title">My Salary</div><div class="page-subtitle">Salary details and attendance-based earnings</div></div></div>

    <div class="grid-3 mb-24">
      <div class="stat-card green"><div class="stat-num">₹{{t()?.salary || 0}}</div><div class="stat-label">Daily Rate</div><div class="stat-icon">💰</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{todayEarning()}}</div><div class="stat-label">Today Earning</div><div class="stat-icon">📅</div></div>
      <div class="stat-card blue"><div class="stat-num">₹{{totalApproved()}}</div><div class="stat-label">Total Approved</div><div class="stat-icon">✅</div></div>
    </div>

    <div class="card mb-16">
      <div class="card-title">Today's Progress</div>
      <div class="flex flex-center justify-between mb-8">
        <span class="text-sm text-muted">{{todayPeriods()}} / 8 periods</span>
        <span class="font-mono text-success">₹{{todayEarning()}}</span>
      </div>
      <div class="salary-bar"><div class="salary-fill" [style.width]="salaryPct()+'%'"></div></div>
    </div>

    <div class="card">
      <div class="card-title">Attendance & Salary Log</div>
      <div class="alert alert-info" *ngIf="myTA().length === 0">No records yet. Mark attendance to see earnings.</div>
      <div class="table-wrap" *ngIf="myTA().length > 0">
        <table>
          <thead><tr><th>Date</th><th>Periods</th><th>Earning</th><th>Status</th></tr></thead>
          <tbody>
            <tr *ngFor="let ta of myTA()">
              <td>{{ta.date}}</td><td>{{ta.periodsCount}}</td>
              <td><span class="font-mono text-success">₹{{ta.salary.toFixed(0)}}</span></td>
              <td><span class="badge" [class.badge-success]="ta.status==='approved'" [class.badge-warning]="ta.status==='pending'" [class.badge-danger]="ta.status==='rejected'">{{ta.status}}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TeacherSalaryComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  uid()           { return this.auth.currentUser()?.id || ''; }
  t()             { return this.data.getTeacher(this.uid()); }
  myTA()          { return [...this.data.teacherAttendance().filter(ta => ta.teacherId === this.uid())].reverse(); }
  todayPeriods()  { return this.data.getTodayPeriods(this.uid()); }
  todayEarning()  { const t = this.t(); return t ? Math.round(t.salary / 8 * this.todayPeriods()) : 0; }
  salaryPct()     { return Math.min(this.todayPeriods() / 8 * 100, 100); }
  totalApproved() { return Math.round(this.data.getTeacherEarnings(this.uid())); }
}
