// src/app/student/student-attendance.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header"><div><div class="page-title">My Attendance</div></div></div>

    <div class="grid-3 mb-24">
      <div class="stat-card green"><div class="stat-num">{{stats().present}}</div><div class="stat-label">Present</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{stats().absent}}</div><div class="stat-label">Absent</div><div class="stat-icon">❌</div></div>
      <div class="stat-card" [class.green]="stats().rate>=75" [class.red]="stats().rate<50" [class.gold]="stats().rate>=50&&stats().rate<75">
        <div class="stat-num">{{stats().rate}}%</div><div class="stat-label">Rate</div><div class="stat-icon">📊</div>
      </div>
    </div>

    <div class="alert alert-danger mb-16" *ngIf="stats().total > 0 && stats().rate < 75">
      ⚠️ Your attendance is below 75%. You may be barred from exams if it falls further.
    </div>
    <div class="alert alert-success mb-16" *ngIf="stats().total > 0 && stats().rate >= 75">
      ✅ Attendance is satisfactory. Keep it up!
    </div>

    <!-- Overall progress -->
    <div class="card mb-16">
      <div class="card-title">Attendance Overview</div>
      <div class="flex flex-center justify-between mb-8">
        <span class="text-sm text-muted">{{stats().present}} present of {{stats().total}} total classes</span>
        <span class="font-mono" style="font-size:16px;font-weight:700" [style.color]="stats().rate>=75?'var(--green)':stats().rate>=50?'var(--gold)':'var(--danger)'">
          {{stats().rate}}%
        </span>
      </div>
      <div class="progress" style="height:10px">
        <div class="progress-bar" [style.width]="stats().rate+'%'"
          [style.background]="stats().rate>=75?'var(--green)':stats().rate>=50?'var(--gold)':'var(--danger)'"></div>
      </div>
    </div>

    <!-- Subject-wise -->
    <div class="card mb-16">
      <div class="card-title">Subject-wise Attendance</div>
      <div class="alert alert-info" *ngIf="subjectStats().length === 0">No records yet.</div>
      <div class="table-wrap" *ngIf="subjectStats().length > 0">
        <table>
          <thead><tr><th>Subject</th><th>Present</th><th>Absent</th><th>Rate</th></tr></thead>
          <tbody>
            <tr *ngFor="let row of subjectStats()">
              <td><b>{{row.subject}}</b></td>
              <td><span class="text-success">{{row.present}}</span></td>
              <td><span class="text-danger">{{row.absent}}</span></td>
              <td>
                <span class="badge" [class.badge-success]="row.rate>=75" [class.badge-warning]="row.rate>=50&&row.rate<75" [class.badge-danger]="row.rate<50">
                  {{row.rate}}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Detailed records -->
    <div class="card">
      <div class="card-title">Attendance Records</div>
      <div class="alert alert-info" *ngIf="myRecords().length === 0">No attendance records yet.</div>
      <div class="table-wrap" *ngIf="myRecords().length > 0">
        <table>
          <thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead>
          <tbody>
            <tr *ngFor="let a of myRecords()">
              <td>{{a.date}}</td>
              <td>{{getSubject(a.timetableId)}}</td>
              <td>
                <span class="badge" [class.badge-success]="a.status==='present'" [class.badge-danger]="a.status==='absent'">
                  {{a.status}}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StudentAttendanceComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  uid()       { return this.auth.currentUser()?.id || ''; }
  stats()     { return this.data.getAttendanceStats(this.uid()); }
  myRecords() { return [...this.data.attendance().filter(a => a.studentId === this.uid())].reverse(); }
  getSubject(ttId: string) { return this.data.timetable().find(t => t.id === ttId)?.subject || '?'; }

  subjectStats() {
    const records = this.data.attendance().filter(a => a.studentId === this.uid());
    const bySubject: Record<string, { present: number; absent: number }> = {};
    records.forEach(a => {
      const subj = this.getSubject(a.timetableId);
      if (!bySubject[subj]) bySubject[subj] = { present: 0, absent: 0 };
      bySubject[subj][a.status === 'present' ? 'present' : 'absent']++;
    });
    return Object.entries(bySubject).map(([subject, d]) => ({
      subject,
      present: d.present,
      absent:  d.absent,
      rate: d.present + d.absent > 0 ? Math.round(d.present / (d.present + d.absent) * 100) : 0,
    }));
  }
}
