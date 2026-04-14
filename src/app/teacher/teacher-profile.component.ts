// src/app/teacher/teacher-profile.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService, initials, avatarColor } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-profile',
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
          <div class="text-sm text-muted">TEACHER</div>
          <div class="text-sm text-muted">{{user()?.empId}}</div>
        </div>
      </div>
      <hr class="divider" />
      <div *ngFor="let row of rows()" class="flex flex-center justify-between" style="padding:8px 0;border-bottom:1px solid var(--border)">
        <span class="text-sm text-muted" style="text-transform:capitalize">{{row.label}}</span>
        <span style="font-size:13px;font-weight:500">{{row.value}}</span>
      </div>
    </div>
  `
})
export class TeacherProfileComponent {
  initials = initials;
  avatarColor = avatarColor;
  constructor(public auth: AuthService, public data: DataService) {}
  user() { return this.auth.currentUser(); }
  t()    { return this.data.getTeacher(this.user()?.id || ''); }
  rows() {
    const t = this.t();
    if (!t) return [];
    return [
      { label: 'Employee ID',  value: t.empId },
      { label: 'Email',        value: t.email },
      { label: 'Phone',        value: t.phone },
      { label: 'Department',   value: t.dept },
      { label: 'Type',         value: t.type === 'full' ? 'Full-Time' : 'Part-Time' },
      { label: 'Daily Salary', value: '₹' + t.salary },
      { label: 'Subjects',     value: t.subjects.join(', ') },
      { label: 'Status',       value: t.status.toUpperCase() },
    ];
  }
}
