import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-inbox',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Parent Inbox</div>
        <div class="page-subtitle">Announcements, reminders, and communication relevant to your child</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{messages().length}}</div><div class="stat-label">Messages</div><div class="stat-icon">📬</div></div>
      <div class="stat-card gold"><div class="stat-num">{{warnings()}}</div><div class="stat-label">Reminders</div><div class="stat-icon">⏰</div></div>
      <div class="stat-card green"><div class="stat-num">{{announcements().length}}</div><div class="stat-label">Announcements</div><div class="stat-icon">📢</div></div>
      <div class="stat-card red"><div class="stat-num">{{childFeeDue() > 0 ? 'Yes' : 'No'}}</div><div class="stat-label">Fee Due Alert</div><div class="stat-icon">💳</div></div>
    </div>

    <div class="feature-list">
      <div class="feature-row" *ngFor="let item of messages()">
        <div>
          <div class="feature-title">{{item.title}}</div>
          <div class="feature-meta">{{item.fromName || 'Campus Office'}} · {{item.sentAt}}</div>
          <div class="feature-body">{{item.body}}</div>
        </div>
        <span class="badge" [class.badge-warning]="item.type === 'warning'" [class.badge-danger]="item.type === 'danger'" [class.badge-success]="item.type === 'success'" [class.badge-info]="item.type === 'info'">{{item.type}}</span>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:14px; border:1px solid var(--border); border-radius:18px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:14px; font-weight:600; color:var(--text); }
    .feature-meta, .feature-body { margin-top:4px; font-size:12px; color:var(--text2); line-height:1.6; }
  `]
})
export class ParentInboxComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  child() {
    const childId = this.auth.currentUser()?.childId;
    return childId ? this.data.getStudent(childId) : null;
  }
  childFeeDue() { return this.child() ? this.data.getFeeSummary(this.child()!.id).due : 0; }
  announcements() {
    const child = this.child();
    return this.data.announcements().filter(item => item.to === 'all' || item.to === 'students' || (child && item.to === `${child.class}-${child.section}`));
  }
  messages() {
    const child = this.child();
    const audiences = ['all', 'parents', 'students'];
    if (child) audiences.push(`${child.class}-${child.section}`);
    const items = this.data.getNotificationsFor(audiences);
    return items.sort((a, b) => `${b.sentAt}`.localeCompare(`${a.sentAt}`));
  }
  warnings() { return this.messages().filter(item => item.type === 'warning' || item.type === 'danger').length; }
}
