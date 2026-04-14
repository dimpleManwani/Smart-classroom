// src/app/hod/attendance.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Attendance Overview</div><div class="page-subtitle">Student attendance across all classes</div></div>
    </div>

    <div class="grid-3 mb-24">
      <div class="stat-card green">
        <div class="stat-num">{{presentToday()}}</div><div class="stat-label">Present Today</div><div class="stat-icon">✅</div>
      </div>
      <div class="stat-card red">
        <div class="stat-num">{{absentToday()}}</div><div class="stat-label">Absent Today</div><div class="stat-icon">❌</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-num">{{data.attendance().length}}</div><div class="stat-label">Total Records</div><div class="stat-icon">📊</div>
      </div>
    </div>

    <div class="card mb-16">
      <div class="card-title">Teacher-wise Attendance Summary</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Teacher</th><th>Present</th><th>Absent</th><th>Rate</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of data.approvedTeachers()">
              <td><b>{{t.name}}</b></td>
              <td><span class="text-success">{{presentCount(t.id)}}</span></td>
              <td><span class="text-danger">{{absentCount(t.id)}}</span></td>
              <td>
                <div class="flex flex-center gap-8">
                  <div class="progress" style="flex:1">
                    <div class="progress-bar" [style.width]="rate(t.id)+'%'" [style.background]="rate(t.id)>75?'var(--green)':rate(t.id)>50?'var(--gold)':'var(--danger)'"></div>
                  </div>
                  <span style="font-size:12px;font-family:monospace;min-width:36px">{{rate(t.id)}}%</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Recent Attendance Records</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Student</th><th>Class</th><th>Subject</th><th>Status</th></tr></thead>
          <tbody>
            <tr *ngFor="let a of recentRecords()">
              <td>{{a.date}}</td>
              <td>{{data.getStudent(a.studentId)?.name || '?'}}</td>
              <td>{{a.class}} {{a.section}}</td>
              <td>{{getTTSubject(a.timetableId)}}</td>
              <td><span class="badge" [class.badge-success]="a.status==='present'" [class.badge-danger]="a.status==='absent'">{{a.status}}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AttendanceComponent {
  constructor(public data: DataService) {}
  presentToday() { return this.data.attendance().filter(a => a.status === 'present' && a.date === today()).length; }
  absentToday()  { return this.data.attendance().filter(a => a.status === 'absent'  && a.date === today()).length; }
  presentCount(tid: string) { return this.data.attendance().filter(a => a.teacherId === tid && a.status === 'present').length; }
  absentCount(tid: string)  { return this.data.attendance().filter(a => a.teacherId === tid && a.status === 'absent').length; }
  rate(tid: string) {
    const p = this.presentCount(tid), ab = this.absentCount(tid);
    return p + ab > 0 ? Math.round(p / (p + ab) * 100) : 0;
  }
  recentRecords() { return [...this.data.attendance()].reverse().slice(0, 10); }
  getTTSubject(id: string) { return this.data.timetable().find(t => t.id === id)?.subject || '?'; }
}
