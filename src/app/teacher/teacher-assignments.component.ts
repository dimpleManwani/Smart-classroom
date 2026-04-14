import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-assignments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Assignment & LMS</div>
        <div class="page-subtitle">Track assignments, submissions, grading, and study materials</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{assignments().length}}</div><div class="stat-label">Assignments</div><div class="stat-icon">🧾</div></div>
      <div class="stat-card green"><div class="stat-num">{{gradedCount()}}</div><div class="stat-label">Graded</div><div class="stat-icon">✅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{submittedCount()}}</div><div class="stat-label">Submitted</div><div class="stat-icon">📥</div></div>
      <div class="stat-card red"><div class="stat-num">{{pendingCount()}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Class</th><th>Due Date</th><th>Study Material</th><th>Submissions</th></tr></thead>
          <tbody>
            <tr *ngFor="let assignment of assignments()">
              <td>{{assignment.title}}</td>
              <td>{{assignment.class}} {{assignment.section}}</td>
              <td>{{assignment.dueDate}}</td>
              <td>{{assignment.studyMaterial}}</td>
              <td>{{data.getSubmissionsForAssignment(assignment.id).length}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TeacherAssignmentsComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  assignments() { return this.data.assignments().filter(item => item.teacherId === this.auth.currentUser()?.id); }
  allSubs() { return this.assignments().flatMap(item => this.data.getSubmissionsForAssignment(item.id)); }
  gradedCount() { return this.allSubs().filter(item => item.status === 'graded').length; }
  submittedCount() { return this.allSubs().filter(item => item.status === 'submitted').length; }
  pendingCount() { return this.allSubs().filter(item => item.status === 'pending').length; }
}
