import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-quizzes',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Quiz & Marks</div>
        <div class="page-subtitle">Monitor evaluations, grading load, and exam duties</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{assignments().length}}</div><div class="stat-label">Assessment Items</div><div class="stat-icon">🧠</div></div>
      <div class="stat-card green"><div class="stat-num">{{graded()}}</div><div class="stat-label">Graded</div><div class="stat-icon">✅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{pendingReview()}}</div><div class="stat-label">Need Review</div><div class="stat-icon">📝</div></div>
      <div class="stat-card red"><div class="stat-num">{{examDuties().length}}</div><div class="stat-label">Exam Duties</div><div class="stat-icon">🎫</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Assessment Load</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let assignment of assignments()">
            <div>
              <div class="feature-title">{{assignment.title}}</div>
              <div class="feature-meta">{{assignment.subject}} · {{assignment.class}} {{assignment.section}}</div>
            </div>
            <span>{{data.getSubmissionsForAssignment(assignment.id).length}} submissions</span>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Upcoming Exam Duties</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let duty of examDuties()">
            <div>
              <div class="feature-title">{{duty.subject}}</div>
              <div class="feature-meta">{{duty.date}} · Room #{{data.getRoom(duty.roomId)?.number}}</div>
            </div>
            <span>{{duty.class}} {{duty.section}}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); color:var(--text); }
    .feature-title { font-size:13px; font-weight:600; }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class TeacherQuizzesComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  assignments() { return this.data.assignments().filter(item => item.teacherId === this.auth.currentUser()?.id); }
  submissions() { return this.assignments().flatMap(item => this.data.getSubmissionsForAssignment(item.id)); }
  graded() { return this.submissions().filter(item => item.status === 'graded').length; }
  pendingReview() { return this.submissions().filter(item => item.status === 'submitted').length; }
  examDuties() { return this.data.getTeacherExamDuties(this.auth.currentUser()?.id || ''); }
}
