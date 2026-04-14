// src/app/teacher/att-report.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-att-report',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header"><div><div class="page-title">Attendance Report</div></div></div>
    <div *ngFor="let g of classGroups()" class="card mb-16">
      <div class="card-title">{{g.cls}} {{g.section}} — Attendance</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Present</th><th>Absent</th><th>Rate</th></tr></thead>
          <tbody>
            <tr *ngFor="let s of classStudents(g.cls, g.section)">
              <td><span class="font-mono text-sm">{{s.rollNo}}</span></td>
              <td><b>{{s.name}}</b></td>
              <td><span class="text-success">{{pres(s.id)}}</span></td>
              <td><span class="text-danger">{{abs(s.id)}}</span></td>
              <td>
                <span class="badge" [class.badge-success]="rate(s.id)>=75" [class.badge-warning]="rate(s.id)>=50&&rate(s.id)<75" [class.badge-danger]="rate(s.id)<50">
                  {{rate(s.id)}}%
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="alert alert-info" *ngIf="classGroups().length === 0">No classes assigned yet.</div>
  `
})
export class AttReportComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  uid() { return this.auth.currentUser()?.id || ''; }
  classGroups() {
    const seen = new Set<string>();
    return this.data.timetable().filter(tt => tt.teacherId === this.uid() && tt.approved).filter(tt => {
      const k = tt.class + '-' + tt.section;
      if (seen.has(k)) return false; seen.add(k); return true;
    }).map(tt => ({ cls: tt.class, section: tt.section }));
  }
  classStudents(cls: string, sec: string) { return this.data.approvedStudents().filter(s => s.class === cls && s.section === sec); }
  pres(sid: string) { return this.data.attendance().filter(a => a.studentId === sid && a.teacherId === this.uid() && a.status === 'present').length; }
  abs(sid: string)  { return this.data.attendance().filter(a => a.studentId === sid && a.teacherId === this.uid() && a.status === 'absent').length; }
  rate(sid: string) { const p = this.pres(sid), a = this.abs(sid); return p+a > 0 ? Math.round(p/(p+a)*100) : 0; }
}
