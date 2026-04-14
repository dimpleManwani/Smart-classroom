// src/app/student/student-announcements.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService, initials, avatarColor } from '../shared/services/data.service';

@Component({
  selector: 'app-student-announcements',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header"><div><div class="page-title">Announcements</div><div class="page-subtitle">Notices and updates for you</div></div></div>
    <div class="alert alert-info" *ngIf="visible().length === 0">No announcements available.</div>
    <div *ngFor="let an of visible()" class="ann-card">
      <div class="ann-header">
        <div class="ann-avatar" [style.background]="avatarColor(an.fromName)+'22'" [style.color]="roleColor(an.role)">
          {{initials(an.fromName)}}
        </div>
        <div>
          <div class="ann-author">{{an.fromName}} <span *ngIf="an.pinned">📌</span></div>
          <div class="ann-time">{{an.role.toUpperCase()}} · {{an.date}}</div>
        </div>
      </div>
      <div class="ann-title">{{an.title}}</div>
      <div class="ann-body">{{an.body}}</div>
    </div>
  `
})
export class StudentAnnouncementsComponent {
  initials = initials; avatarColor = avatarColor;
  constructor(public auth: AuthService, public data: DataService) {}
  myData() { return this.data.getStudent(this.auth.currentUser()?.id || ''); }
  roleColor(role: string) { return role==='hod'?'var(--highlight)':role==='teacher'?'var(--info)':'var(--success)'; }
  visible() {
    const s = this.myData();
    return this.data.announcements().filter(a =>
      a.to === 'all' ||
      a.to === 'students' ||
      (s && a.to === s.class + '-' + s.section)
    );
  }
}
