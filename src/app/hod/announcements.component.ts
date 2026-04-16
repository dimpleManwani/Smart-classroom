// src/app/hod/announcements.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, initials, avatarColor, nowStr } from '../shared/services/data.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Announcements</div><div class="page-subtitle">Notices, updates & messages</div></div>
      <button class="btn btn-primary" (click)="showAdd.set(true)">+ New Announcement</button>
    </div>

    <div class="alert alert-success" *ngIf="message()">{{message()}}</div>
    <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>
    <div class="alert alert-info" *ngIf="data.announcements().length === 0">No announcements yet.</div>

    <div *ngFor="let an of data.announcements()" class="ann-card">
      <div class="ann-header">
        <div class="ann-avatar" [style.background]="avatarColor(an.fromName)+'22'" [style.color]="roleColor(an.role)">
          {{initials(an.fromName)}}
        </div>
        <div>
          <div class="ann-author">{{an.fromName}} <span *ngIf="an.pinned">📌</span></div>
          <div class="ann-time">{{an.role.toUpperCase()}} · To: {{an.to}} · {{an.date}}</div>
        </div>
      </div>
      <div class="ann-title">{{an.title}}</div>
      <div class="ann-body">{{an.body}}</div>
    </div>

    <!-- Add Modal -->
    <div class="modal-overlay" *ngIf="showAdd()" (click)="showAdd.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header"><div class="modal-title">📢 New Announcement</div><button class="modal-close" (click)="showAdd.set(false)">✕</button></div>
        <div class="form-group"><label>Title</label><input [(ngModel)]="na.title" placeholder="Announcement title" /></div>
        <div class="form-group"><label>Message</label><textarea [(ngModel)]="na.body" placeholder="Write your announcement..."></textarea></div>
        <div class="form-row">
          <div class="form-group"><label>Target Audience</label>
            <select [(ngModel)]="na.to">
              <option *ngFor="let t of targets()" [value]="t">{{t}}</option>
            </select>
          </div>
          <div class="form-group"><label>Pin Announcement</label>
            <select [(ngModel)]="na.pinned"><option [ngValue]="false">No</option><option [ngValue]="true">Yes</option></select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showAdd.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="post()">Post Announcement</button>
        </div>
      </div>
    </div>
  `
})
export class AnnouncementsComponent {
  initials = initials; avatarColor = avatarColor;
  showAdd = signal(false);
  message = signal('');
  error = signal('');
  na: any = { title:'', body:'', to:'all', pinned:false };

  constructor(public data: DataService, public auth: AuthService) {}
  targets() { return this.data.announcementTargets('hod'); }

  roleColor(role: string) { return role==='hod'?'var(--highlight)':role==='teacher'?'var(--info)':'var(--success)'; }

  post() {
    this.message.set('');
    this.error.set('');
    if (!this.na.title || !this.na.body) {
      this.error.set('Title and message are required before posting an announcement.');
      return;
    }
    const u = this.auth.currentUser()!;
    this.data.addAnnouncement({ ...this.na, from:u.id, fromName:u.name, role:u.role, date:nowStr() });
    this.na = { title:'', body:'', to:'all', pinned:false };
    this.showAdd.set(false);
    this.message.set('Announcement posted successfully.');
  }
}
