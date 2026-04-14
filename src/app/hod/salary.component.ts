// src/app/hod/salary.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-salary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Salary & Payroll</div><div class="page-subtitle">Teacher salary management and approval</div></div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card green">
        <div class="stat-num">₹{{totalPayroll()}}</div><div class="stat-label">Monthly Payroll</div><div class="stat-icon">💰</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-num">{{fullTimeCount()}}</div><div class="stat-label">Full-Time</div><div class="stat-icon">🧑‍💼</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-num">{{partTimeCount()}}</div><div class="stat-label">Part-Time</div><div class="stat-icon">⏰</div>
      </div>
      <div class="stat-card red">
        <div class="stat-num">{{data.pendingSalary().length}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div>
      </div>
    </div>

    <div class="card mb-16">
      <div class="card-title">Teacher Salary Details</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Emp ID</th><th>Teacher</th><th>Type</th><th>Daily Rate</th><th>Today Periods</th><th>Today Earning</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of data.approvedTeachers()">
              <td><span class="font-mono text-sm">{{t.empId}}</span></td>
              <td><b>{{t.name}}</b></td>
              <td>
                <span class="badge"
                  [class.badge-success]="isFullTime(t)"
                  [class.badge-warning]="isPartTime(t)">
                  {{t.type === 'full' ? 'Full' : 'Part'}}
                </span>
              </td>
              <td><span class="font-mono">₹{{t.salary}}/day</span></td>
              <td>{{todayPeriods(t.id)}}</td>
              <td><span class="font-mono text-success">₹{{todayEarning(t)}}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Attendance and Salary Log</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Teacher</th><th>Periods</th><th>Salary</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ta of data.teacherAttendance()">
              <td>{{ta.date}}</td>
              <td>{{data.getTeacher(ta.teacherId)?.name || '?'}}</td>
              <td>{{ta.periodsCount}}</td>
              <td><span class="font-mono">₹{{ta.salary.toFixed(0)}}</span></td>
              <td>
                <span class="badge"
                  [class.badge-success]="isApproved(ta)"
                  [class.badge-warning]="isPending(ta)"
                  [class.badge-danger]="isRejected(ta)">
                  {{ta.status}}
                </span>
              </td>
              <td>
                <div class="flex gap-4" *ngIf="isPending(ta)">
                  <button class="btn btn-sm btn-success" (click)="data.approveSalary(ta.id)">Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="data.rejectSalary(ta.id)">Reject</button>
                </div>
                <span *ngIf="!isPending(ta)" class="text-success">Done</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SalaryComponent {
  constructor(public data: DataService) {}

  totalPayroll()  { return this.data.approvedTeachers().reduce((s, t) => s + t.salary, 0); }
  fullTimeCount() { return this.data.approvedTeachers().filter(t => t.type === 'full').length; }
  partTimeCount() { return this.data.approvedTeachers().filter(t => t.type === 'part').length; }
  todayPeriods(id: string) { return this.data.getTodayPeriods(id); }
  todayEarning(t: any)     { return Math.round(t.salary / 8 * this.todayPeriods(t.id)); }

  isFullTime(t: any)   { return t.type === 'full'; }
  isPartTime(t: any)   { return t.type === 'part'; }
  isApproved(ta: any)  { return ta.status === 'approved'; }
  isPending(ta: any)   { return ta.status === 'pending'; }
  isRejected(ta: any)  { return ta.status === 'rejected'; }
}
