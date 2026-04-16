// src/app/student/student-dashboard.component.ts
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { DataService, initials, avatarColor } from '../shared/services/data.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Welcome, {{firstName()}} 👋</div>
        <div class="page-subtitle">{{myData()?.class}} · Section {{myData()?.section}} · {{myData()?.rollNo}}</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card green">
        <div class="stat-num">{{stats().present}}</div><div class="stat-label">Present</div><div class="stat-icon">✅</div>
      </div>
      <div class="stat-card red">
        <div class="stat-num">{{stats().absent}}</div><div class="stat-label">Absent</div><div class="stat-icon">❌</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-num">{{stats().rate}}%</div><div class="stat-label">Attendance Rate</div><div class="stat-icon">📊</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-num">{{myTT().length}}</div><div class="stat-label">Total Classes</div><div class="stat-icon">📅</div>
      </div>
    </div>

    <!-- Attendance warning -->
    <div class="alert alert-danger mb-16" *ngIf="stats().total > 0 && stats().rate < 75">
      ⚠️ Your attendance is below 75% ({{stats().rate}}%). Please attend classes regularly.
    </div>
    <div class="alert alert-success mb-16" *ngIf="stats().total > 0 && stats().rate >= 75">
      ✅ Your attendance is {{stats().rate}}% — Keep it up!
    </div>

    <div class="grid-2">
      <!-- Today's Classes -->
      <div class="card">
        <div class="card-title">📅 Today's Schedule</div>
        <div class="alert alert-info" *ngIf="todayClasses().length === 0">No classes scheduled today.</div>
        <div class="att-list">
          <div *ngFor="let tt of todayClasses()" class="att-item">
            <div style="width:8px;height:8px;border-radius:50%;background:var(--green);flex-shrink:0"></div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:600">{{tt.subject}}</div>
              <div class="text-sm text-muted">
                {{tt.time}} · {{teacherName(tt.teacherId)}} · Room {{roomNum(tt.roomId)}}
              </div>
            </div>
          </div>
        </div>
        <a routerLink="/student/timetable" class="btn btn-secondary btn-sm mt-16">View Full Timetable</a>
      </div>

      <!-- My Teacher -->
      <div class="card" *ngIf="myTeacher()">
        <div class="card-title">👨‍🏫 My Teacher</div>
        <div class="flex flex-center gap-12 mb-16">
          <div class="avatar" [style.background]="avatarColor(myTeacher()!.name)" style="width:48px;height:48px;font-size:18px;color:#fff">
            {{initials(myTeacher()!.name)}}
          </div>
          <div>
            <div style="font-size:15px;font-weight:600">{{myTeacher()!.name}}</div>
            <div class="text-sm text-muted">{{myTeacher()!.subjects.join(', ')}}</div>
            <div class="text-sm text-muted">{{myTeacher()!.email}}</div>
          </div>
        </div>
        <a routerLink="/student/attendance" class="btn btn-secondary btn-sm">View My Attendance</a>
      </div>
    </div>

    <div class="card mt-16">
      <div class="card-title">🧠 AI Study Assistant</div>
      <div class="text-sm text-muted mb-16">
        Use the campus AI assistant to check attendance risk, fee status, exam readiness, and what to complete next.
      </div>
      <a routerLink="/student/ai" class="btn btn-primary btn-sm">Open AI Command Center</a>
    </div>

    <!-- Recent Announcements -->
    <div class="card mt-16">
      <div class="card-title">📢 Recent Announcements</div>
      <div class="alert alert-info" *ngIf="recentAnn().length === 0">No announcements for you.</div>
      <div *ngFor="let an of recentAnn().slice(0,3)" class="ann-card">
        <div class="ann-header">
          <div class="ann-avatar" [style.background]="avatarColor(an.fromName)+'22'" style="color:var(--highlight)">{{initials(an.fromName)}}</div>
          <div>
            <div class="ann-author">{{an.fromName}} <span *ngIf="an.pinned">📌</span></div>
            <div class="ann-time">{{an.date}}</div>
          </div>
        </div>
        <div class="ann-title">{{an.title}}</div>
        <div class="ann-body">{{an.body}}</div>
      </div>
    </div>
  `
})
export class StudentDashboardComponent {
  initials = initials; avatarColor = avatarColor;
  constructor(public auth: AuthService, public data: DataService) {}

  uid = computed(() => this.auth.currentUser()?.id || '');
  firstName = computed(() => this.auth.currentUser()?.name.split(' ')[0] || '');
  myData = computed(() => this.data.getStudent(this.uid()));
  myTeacher = computed(() => {
    const s = this.myData();
    return s ? this.data.getTeacher(s.teacherId) : null;
  });
  stats = computed(() => this.data.getAttendanceStats(this.uid()));
  myTT = computed(() => {
    const s = this.myData();
    return s ? this.data.getTimetableFor(s.class, s.section) : [];
  });
  todayDay()   { return new Date().toLocaleDateString('en-US', { weekday: 'long' }); }
  todayClasses = computed(() => this.myTT().filter(tt => tt.day === this.todayDay()));
  teacherName(id: string) { return this.data.getTeacher(id)?.name.split(' ').slice(-1)[0] || '?'; }
  roomNum(id: string)     { const r = this.data.getRoom(id); return r ? '#' + r.number : '?'; }
  recentAnn = computed(() => {
    const s = this.myData();
    return this.data.announcements().filter(a =>
      a.to === 'all' || (s && (a.to === s.class + '-' + s.section || a.to === 'students'))
    );
  });
}
