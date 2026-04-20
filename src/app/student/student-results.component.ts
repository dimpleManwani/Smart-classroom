import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-results',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Exam Results</div>
        <div class="page-subtitle">View results, grade card insights, and download hall tickets for published exams.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{results().length}}</div><div class="stat-label">Published Results</div><div class="stat-icon">🏅</div></div>
      <div class="stat-card green"><div class="stat-num">{{average()}}%</div><div class="stat-label">Average Score</div><div class="stat-icon">📘</div></div>
      <div class="stat-card gold"><div class="stat-num">{{hallTicketsReady()}}</div><div class="stat-label">Hall Tickets Ready</div><div class="stat-icon">🎫</div></div>
      <div class="stat-card red"><div class="stat-num">{{cgpa()}}</div><div class="stat-label">Estimated CGPA</div><div class="stat-icon">⭐</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Grade Card</div>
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
        <div class="flex gap-8 mt-16">
          <button class="btn btn-outline" (click)="downloadGradeCard()">Download Grade Card</button>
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
            <div class="flex gap-8 flex-wrap">
              <span class="badge" [class.badge-success]="exam.hallTicketPublished" [class.badge-warning]="!exam.hallTicketPublished">{{exam.hallTicketPublished ? 'Hall Ticket Ready' : 'Pending'}}</span>
              <button class="btn btn-sm btn-primary" *ngIf="exam.hallTicketPublished" (click)="downloadHallTicket(exam.id)">Download</button>
            </div>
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
    @media (max-width:720px){ .feature-row { flex-direction:column; align-items:flex-start; } }
  `]
})
export class StudentResultsComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  student = computed(() => this.data.getStudent(this.auth.currentUser()?.id || ''));
  results = computed(() => this.data.getExamResultsForStudent(this.auth.currentUser()?.id || ''));
  upcomingExams = computed(() => {
    const student = this.student();
    return student ? this.data.getUpcomingExamsFor(student.class, student.section) : [];
  });

  average() {
    if (!this.results().length) return 0;
    return Math.round(this.results().reduce((sum, item) => sum + item.marksObtained / item.maxMarks * 100, 0) / this.results().length);
  }

  cgpa() {
    return (this.average() / 9.5).toFixed(1);
  }

  hallTicketsReady() {
    return this.upcomingExams().filter(item => item.hallTicketPublished).length;
  }

  downloadHallTicket(examId: string) {
    const exam = this.upcomingExams().find(item => item.id === examId);
    const student = this.student();
    if (!exam || !student) return;
    const text = [
      'SMART CAMPUS HALL TICKET',
      `Student: ${student.name}`,
      `Roll No: ${student.rollNo}`,
      `Class: ${student.class} ${student.section}`,
      `Exam: ${exam.title}`,
      `Subject: ${exam.subject}`,
      `Date: ${exam.date}`,
      `Time: ${exam.startTime} - ${exam.endTime}`,
      `Room: ${this.data.getRoom(exam.roomId)?.number || '-'}`,
    ].join('\n');
    this.downloadText(text, `${student.rollNo}-${exam.subject.replace(/\s+/g, '-')}-hall-ticket.txt`);
  }

  downloadGradeCard() {
    const student = this.student();
    if (!student) return;
    const text = [
      'SMART CAMPUS GRADE CARD',
      `Student: ${student.name}`,
      `Roll No: ${student.rollNo}`,
      `Average: ${this.average()}%`,
      `Estimated CGPA: ${this.cgpa()}`,
      '',
      ...this.results().map(item => `${item.subject}: ${item.marksObtained}/${item.maxMarks} (${item.grade})`),
    ].join('\n');
    this.downloadText(text, `${student.rollNo}-grade-card.txt`);
  }

  private downloadText(text: string, filename: string) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
