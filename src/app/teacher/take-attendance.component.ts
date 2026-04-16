// src/app/teacher/take-attendance.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today, nowStr } from '../shared/services/data.service';
import { TimetableEntry } from '../shared/models/models';

@Component({
  selector: 'app-take-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Take Attendance</div><div class="page-subtitle">Mark student attendance for your classes</div></div>
    </div>

    <div class="card mb-16">
      <div class="card-title">Select Class</div>
      <div class="flex gap-8" style="flex-wrap:wrap">
        <button *ngFor="let tt of myTT()"
          class="btn" [class.btn-primary]="selectedTT()?.id === tt.id" [class.btn-secondary]="selectedTT()?.id !== tt.id"
          (click)="selectedTT.set(tt)">
          {{tt.class}} {{tt.section}} · {{tt.subject}} · {{tt.day}} P{{tt.period}}
        </button>
      </div>
    </div>

    <div class="alert alert-info" *ngIf="!selectedTT()">Select a class from above to take attendance.</div>

    <div class="card" *ngIf="selectedTT() as tt">
      <div class="card-title">📋 {{tt.subject}} — {{tt.class}} {{tt.section}}</div>
      <div class="flex gap-8 mb-16">
        <span class="badge badge-info">Day: {{tt.day}}</span>
        <span class="badge badge-purple">Period: {{tt.period}}</span>
        <span class="badge badge-gray">Time: {{tt.time}}</span>
        <span class="badge badge-gray">Date: {{todayStr}}</span>
      </div>

      <div class="alert alert-success" *ngIf="alreadySubmitted(tt)">Attendance already submitted for this session today.</div>
      <div class="alert alert-success" *ngIf="message()">{{message()}}</div>
      <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>

      <div class="flex flex-center justify-between mb-12">
        <span class="text-sm text-muted">{{classStudents(tt).length}} Students</span>
        <div class="flex gap-4">
          <button class="btn btn-sm btn-success" (click)="markAll(tt, 'present')">Mark All Present</button>
          <button class="btn btn-sm btn-secondary" (click)="markAll(tt, 'absent')">Mark All Absent</button>
        </div>
      </div>

      <div class="att-list">
        <div *ngFor="let s of classStudents(tt)" class="att-item">
          <div class="att-roll">{{s.rollNo.slice(-5)}}</div>
          <div class="att-name">{{s.name}}</div>
          <div class="att-toggle">
            <button class="att-btn p" [class.active-p]="attMap[s.id] === 'present'" (click)="mark(s.id, 'present')">P</button>
            <button class="att-btn a" [class.active-a]="attMap[s.id] === 'absent'"  (click)="mark(s.id, 'absent')">A</button>
          </div>
        </div>
      </div>

      <div class="flex gap-8 mt-16 justify-end" *ngIf="!alreadySubmitted(tt)">
        <button class="btn btn-primary" (click)="submit(tt)">Submit Attendance & Update Salary</button>
      </div>
    </div>
  `
})
export class TakeAttendanceComponent {
  selectedTT = signal<TimetableEntry | null>(null);
  message = signal('');
  error = signal('');
  attMap: Record<string, 'present' | 'absent'> = {};
  todayStr = today();

  constructor(public auth: AuthService, public data: DataService) {}

  uid()  { return this.auth.currentUser()?.id || ''; }
  myTT() { return this.data.timetable().filter(tt => tt.teacherId === this.uid() && tt.approved); }

  classStudents(tt: TimetableEntry) {
    return this.data.approvedStudents().filter(s => s.class === tt.class && s.section === tt.section);
  }

  alreadySubmitted(tt: TimetableEntry) {
    return this.data.attendance().some(a => a.timetableId === tt.id && a.date === this.todayStr);
  }

  mark(studentId: string, status: 'present' | 'absent') {
    this.attMap = { ...this.attMap, [studentId]: status };
  }

  markAll(tt: TimetableEntry, status: 'present' | 'absent') {
    const map: Record<string, 'present' | 'absent'> = {};
    this.classStudents(tt).forEach(s => map[s.id] = status);
    this.attMap = map;
    this.error.set('');
  }

  submit(tt: TimetableEntry) {
    this.message.set('');
    this.error.set('');
    const uid = this.uid();
    const records = this.classStudents(tt)
      .filter(s => this.attMap[s.id])
      .map(s => ({
        date: this.todayStr, teacherId: uid, timetableId: tt.id,
        studentId: s.id, status: this.attMap[s.id] as 'present' | 'absent',
        class: tt.class, section: tt.section,
      }));

    if (records.length !== this.classStudents(tt).length) {
      this.error.set('Please mark attendance for every student before submitting.');
      return;
    }

    this.data.submitStudentAttendance(records);

    const t = this.data.getTeacher(uid);
    const perPeriod = t ? t.salary / 8 : 400;
    this.data.submitTeacherPeriod(uid, 1, perPeriod);

    this.attMap = {};
    this.selectedTT.set(null);
    this.message.set('Attendance submitted successfully. Salary entry was also created for approval.');
  }
}
