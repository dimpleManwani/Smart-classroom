import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-results',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Marks & Results</div>
        <div class="page-subtitle">Review latest exam performance and grades</div>
      </div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Subject</th><th>Marks</th><th>Max</th><th>Grade</th></tr></thead>
          <tbody>
            <tr *ngFor="let result of results()">
              <td>{{result.subject}}</td>
              <td>{{result.marksObtained}}</td>
              <td>{{result.maxMarks}}</td>
              <td>{{result.grade}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ParentResultsComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  results() { return this.data.getExamResultsForStudent(this.auth.currentUser()?.childId || ''); }
}
