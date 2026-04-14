import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-results',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Exam Results</div>
        <div class="page-subtitle">View marks, grades, hall tickets, and upcoming exams</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{results().length}}</div><div class="stat-label">Published Results</div><div class="stat-icon">🏅</div></div>
      <div class="stat-card green"><div class="stat-num">{{average()}}%</div><div class="stat-label">Average Score</div><div class="stat-icon">📘</div></div>
      <div class="stat-card gold"><div class="stat-num">{{hallTickets()}}</div><div class="stat-label">Hall Tickets Ready</div><div class="stat-icon">🎫</div></div>
      <div class="stat-card red"><div class="stat-num">{{upcomingExams().length}}</div><div class="stat-label">Upcoming Exams</div><div class="stat-icon">📝</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Published Results</div>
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

      <div class="card">
        <div class="card-title">Upcoming Exam Slots</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let exam of upcomingExams()">
            <div>
              <div class="feature-title">{{exam.subject}}</div>
              <div class="feature-meta">{{exam.date}} · {{exam.startTime}}-{{exam.endTime}} · Room #{{data.getRoom(exam.roomId)?.number}}</div>
            </div>
            <span class="badge" [class.badge-success]="exam.hallTicketPublished" [class.badge-warning]="!exam.hallTicketPublished">
              {{exam.hallTicketPublished ? 'Hall Ticket Ready' : 'Pending'}}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:13px; font-weight:600; color:var(--text); }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class StudentResultsComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  student() { return this.data.getStudent(this.auth.currentUser()?.id || ''); }
  results() { return this.data.getExamResultsForStudent(this.auth.currentUser()?.id || ''); }
  average() {
    if (!this.results().length) return 0;
    return Math.round(this.results().reduce((sum, item) => sum + item.marksObtained / item.maxMarks * 100, 0) / this.results().length);
  }
  upcomingExams() {
    const student = this.student();
    return student ? this.data.getUpcomingExamsFor(student.class, student.section) : [];
  }
  hallTickets() { return this.upcomingExams().filter(item => item.hallTicketPublished).length; }
}
