// src/app/hod/admissions.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService, initials, avatarColor } from '../shared/services/data.service';

@Component({
  selector: 'app-admissions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex gap-8 mb-24" style="flex-wrap:wrap">
      <button *ngFor="let tab of tabs; let i = index"
        class="btn" [class.btn-primary]="activeTab()===i" [class.btn-secondary]="activeTab()!==i"
        (click)="activeTab.set(i)">
        {{tab.label}}
        <span class="nav-badge" *ngIf="tab.count() > 0" style="margin-left:4px">{{tab.count()}}</span>
      </button>
    </div>

    <!-- Student Approvals -->
    <ng-container *ngIf="activeTab() === 0">
      <div class="alert alert-success" *ngIf="data.pendingStudents().length === 0">✅ No pending student registrations</div>
      <div class="table-wrap" *ngIf="data.pendingStudents().length > 0">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Class</th><th>Section</th><th>Session</th><th>Phone</th><th>Teacher</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let s of data.pendingStudents()">
              <td><span class="font-mono text-sm text-info">{{s.rollNo}}</span></td>
              <td>
                <div class="flex flex-center gap-8">
                  <div class="avatar" [style.background]="avatarColor(s.name)" style="width:28px;height:28px;font-size:11px;color:#fff">{{initials(s.name)}}</div>
                  <b>{{s.name}}</b>
                </div>
              </td>
              <td>{{s.class}}</td><td>{{s.section}}</td><td>{{s.session}}</td><td>{{s.phone}}</td>
              <td>{{data.getTeacher(s.teacherId)?.name || 'N/A'}}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" (click)="data.approveStudent(s.id)">✓ Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="confirmRejectStudent(s.id)">✗ Reject</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ng-container>

    <!-- Teacher Approvals -->
    <ng-container *ngIf="activeTab() === 1">
      <div class="alert alert-success" *ngIf="data.pendingTeachers().length === 0">✅ No pending teacher applications</div>
      <div class="table-wrap" *ngIf="data.pendingTeachers().length > 0">
        <table>
          <thead><tr><th>Emp ID</th><th>Name</th><th>Dept</th><th>Type</th><th>Subjects</th><th>Email</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of data.pendingTeachers()">
              <td><span class="font-mono text-sm">{{t.empId}}</span></td>
              <td><b>{{t.name}}</b></td>
              <td>{{t.dept}}</td>
              <td><span class="badge" [class.badge-success]="t.type==='full'" [class.badge-warning]="t.type==='part'">{{t.type==='full'?'Full-Time':'Part-Time'}}</span></td>
              <td>{{t.subjects.join(', ')}}</td>
              <td>{{t.email}}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" (click)="data.approveTeacher(t.id)">✓ Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="confirmRejectTeacher(t.id)">✗ Reject</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ng-container>

    <!-- Timetable Approvals -->
    <ng-container *ngIf="activeTab() === 2">
      <div class="alert alert-success" *ngIf="data.pendingTT().length === 0">✅ All timetable entries approved</div>
      <div class="table-wrap" *ngIf="data.pendingTT().length > 0">
        <table>
          <thead><tr><th>Class</th><th>Day</th><th>Period</th><th>Time</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let tt of data.pendingTT()">
              <td>{{tt.class}} {{tt.section}}</td><td>{{tt.day}}</td><td>{{tt.period}}</td><td>{{tt.time}}</td>
              <td><b>{{tt.subject}}</b></td>
              <td>{{data.getTeacher(tt.teacherId)?.name || '?'}}</td>
              <td>{{data.getRoom(tt.roomId) ? '#'+data.getRoom(tt.roomId)!.number : '?'}}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" (click)="data.approveTT(tt.id)">✓ Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="data.rejectTT(tt.id)">✗ Reject</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ng-container>

    <!-- Room Approvals -->
    <ng-container *ngIf="activeTab() === 3">
      <div class="alert alert-success" *ngIf="data.pendingRooms().length === 0">✅ No pending room requests</div>
      <div class="table-wrap" *ngIf="data.pendingRooms().length > 0">
        <table>
          <thead><tr><th>Room</th><th>Teacher</th><th>Class</th><th>Date</th><th>Time</th><th>Purpose</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ra of data.pendingRooms()">
              <td>{{data.getRoom(ra.roomId) ? '#'+data.getRoom(ra.roomId)!.number : '?'}}</td>
              <td>{{data.getTeacher(ra.teacherId)?.name || '?'}}</td>
              <td>{{ra.class}} {{ra.section}}</td><td>{{ra.date}}</td>
              <td>{{ra.startTime}} – {{ra.endTime}}</td><td>{{ra.purpose}}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" (click)="data.approveRoom(ra.id)">✓ Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="data.rejectRoom(ra.id)">✗ Reject</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ng-container>

    <!-- Salary Approvals -->
    <ng-container *ngIf="activeTab() === 4">
      <div class="alert alert-success" *ngIf="data.pendingSalary().length === 0">✅ No pending salary submissions</div>
      <div class="table-wrap" *ngIf="data.pendingSalary().length > 0">
        <table>
          <thead><tr><th>Teacher</th><th>Date</th><th>Periods</th><th>Salary</th><th>Submitted At</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ta of data.pendingSalary()">
              <td><b>{{data.getTeacher(ta.teacherId)?.name || '?'}}</b></td>
              <td>{{ta.date}}</td><td>{{ta.periodsCount}}</td>
              <td><span class="font-mono">₹{{ta.salary.toFixed(0)}}</span></td>
              <td>{{ta.submittedAt}}</td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" (click)="data.approveSalary(ta.id)">✓ Approve</button>
                  <button class="btn btn-sm btn-danger"  (click)="data.rejectSalary(ta.id)">✗ Reject</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </ng-container>
  `
})
export class AdmissionsComponent {
  initials = initials;
  avatarColor = avatarColor;
  activeTab = signal(0);

  tabs = [
    { label: 'Student Approvals',    count: () => this.data.pendingStudents().length },
    { label: 'Teacher Approvals',    count: () => this.data.pendingTeachers().length },
    { label: 'Timetable Approval',   count: () => this.data.pendingTT().length },
    { label: 'Room Allocation',      count: () => this.data.pendingRooms().length },
    { label: 'Salary Approval',      count: () => this.data.pendingSalary().length },
  ];

  constructor(public data: DataService) {}

  confirmRejectStudent(id: string) { if (confirm('Reject this student registration?')) this.data.rejectStudent(id); }
  confirmRejectTeacher(id: string) { if (confirm('Reject this teacher application?')) this.data.rejectTeacher(id); }
}
