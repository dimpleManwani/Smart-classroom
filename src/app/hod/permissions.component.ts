// src/app/hod/permissions.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Permissions & Access Control</div>
        <div class="page-subtitle">Manage what teachers and students can access</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">👨‍🏫 Teacher Permissions</div>
        <div *ngFor="let p of teacherPerms" class="flex flex-center justify-between" style="padding:12px 0;border-bottom:1px solid var(--border)">
          <div>
            <div style="font-size:13px;font-weight:500">{{p.label}}</div>
            <div class="text-xs text-muted">{{p.desc}}</div>
          </div>
          <button class="toggle" [class.on]="getTeacherPerm(p.key)" (click)="toggleTeacher(p.key)"></button>
        </div>
      </div>

      <div class="card">
        <div class="card-title">👨‍🎓 Student Permissions</div>
        <div *ngFor="let p of studentPerms" class="flex flex-center justify-between" style="padding:12px 0;border-bottom:1px solid var(--border)">
          <div>
            <div style="font-size:13px;font-weight:500">{{p.label}}</div>
            <div class="text-xs text-muted">{{p.desc}}</div>
          </div>
          <button class="toggle" [class.on]="getStudentPerm(p.key)" (click)="toggleStudent(p.key)"></button>
        </div>
      </div>
    </div>
  `
})
export class PermissionsComponent {
  teacherPerms = [
    { key:'viewStudents',       label:'View Students',            desc:'Can see student list and details' },
    { key:'takeAttendance',     label:'Take Attendance',          desc:'Can mark student attendance' },
    { key:'viewAttendance',     label:'View Attendance Reports',  desc:'Can see attendance statistics' },
    { key:'makeAnnouncements',  label:'Make Announcements',       desc:'Can post announcements' },
    { key:'viewTimetable',      label:'View Timetable',           desc:'Can see their class timetable' },
    { key:'requestRoom',        label:'Request Room Allocation',  desc:'Can request rooms for classes' },
    { key:'markSalary',         label:'View Salary Info',         desc:'Can view their salary details' },
  ];
  studentPerms = [
    { key:'viewTimetable',      label:'View Timetable',           desc:'Can see class timetable' },
    { key:'viewAttendance',     label:'View Own Attendance',      desc:'Can see their attendance record' },
    { key:'viewAnnouncements',  label:'View Announcements',       desc:'Can see notices and updates' },
  ];

  constructor(public data: DataService) {}

  getTeacherPerm(key: string): boolean { return (this.data.permissions().teacher as any)[key]; }
  getStudentPerm(key: string): boolean { return (this.data.permissions().student as any)[key]; }
  toggleTeacher(key: string) { this.data.updatePermission('teacher', key, !this.getTeacherPerm(key)); }
  toggleStudent(key: string) { this.data.updatePermission('student', key, !this.getStudentPerm(key)); }
}
