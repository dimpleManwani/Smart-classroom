import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-assignments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Assignments & LMS</div>
        <div class="page-subtitle">Track assignments, due dates, submissions, grades, and study materials</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{items().length}}</div><div class="stat-label">Assignments</div><div class="stat-icon">🧾</div></div>
      <div class="stat-card green"><div class="stat-num">{{gradedCount()}}</div><div class="stat-label">Graded</div><div class="stat-icon">✅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{submittedCount()}}</div><div class="stat-label">Submitted</div><div class="stat-icon">📥</div></div>
      <div class="stat-card red"><div class="stat-num">{{pendingCount()}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Assignment</th><th>Subject</th><th>Due Date</th><th>Status</th><th>Marks</th><th>Study Material</th></tr></thead>
          <tbody>
            <tr *ngFor="let item of items()">
              <td>{{item.assignment.title}}</td>
              <td>{{item.assignment.subject}}</td>
              <td>{{item.assignment.dueDate}}</td>
              <td>{{item.submission?.status || 'pending'}}</td>
              <td>{{item.submission?.marks ?? '-'}} / {{item.assignment.totalMarks}}</td>
              <td>{{item.assignment.studyMaterial}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class StudentAssignmentsComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  items() { return this.data.getStudentAssignmentView(this.auth.currentUser()?.id || ''); }
  gradedCount() { return this.items().filter(item => item.submission?.status === 'graded').length; }
  submittedCount() { return this.items().filter(item => item.submission?.status === 'submitted').length; }
  pendingCount() { return this.items().filter(item => !item.submission || item.submission.status === 'pending').length; }
}
