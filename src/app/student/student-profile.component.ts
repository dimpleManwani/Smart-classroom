// src/app/student/student-profile.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService, initials, avatarColor } from '../shared/services/data.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header"><div><div class="page-title">My Profile</div></div></div>
    <div class="card" style="max-width:500px">
      <div class="flex flex-center gap-16 mb-20">
        <div class="avatar" [style.background]="avatarColor(user()?.name||'')" style="width:64px;height:64px;font-size:24px;color:#fff">
          {{initials(user()?.name||'')}}
        </div>
        <div>
          <div style="font-size:18px;font-weight:700">{{user()?.name}}</div>
          <div class="text-sm text-muted">STUDENT</div>
          <div class="text-sm text-muted font-mono">{{user()?.rollNo}}</div>
        </div>
      </div>
      <hr class="divider" />
      <div *ngFor="let row of rows()" class="flex flex-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
        <span class="text-sm text-muted">{{row.label}}</span>
        <span style="font-size:13px;font-weight:500">{{row.value}}</span>
      </div>
    </div>
  `
})
export class StudentProfileComponent {
  initials = initials; avatarColor = avatarColor;
  constructor(public auth: AuthService, public data: DataService) {}
  user()  { return this.auth.currentUser(); }
  myData(){ return this.data.getStudent(this.user()?.id || ''); }
  rows()  {
    const s = this.myData();
    if (!s) return [];
    const t = this.data.getTeacher(s.teacherId);
    const att = this.data.getAttendanceStats(s.id);
    return [
      { label: 'Roll Number', value: s.rollNo },
      { label: 'Class',       value: s.class + ' — Section ' + s.section },
      { label: 'Session',     value: s.session },
      { label: 'Phone',       value: s.phone },
      { label: 'Teacher',     value: t?.name || 'N/A' },
      { label: 'Attendance',  value: `${att.present}/${att.total} (${att.rate}%)` },
      { label: 'Status',      value: s.status.toUpperCase() },
    ];
  }
}
