import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-hod-exams',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Exam Management</div>
        <div class="page-subtitle">Publish hall tickets, enter results, review toppers, and track subject analytics.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{filteredExams().length}}</div><div class="stat-label">Exam Slots</div><div class="stat-icon">📝</div></div>
      <div class="stat-card green"><div class="stat-num">{{publishedHallTickets()}}</div><div class="stat-label">Hall Tickets Published</div><div class="stat-icon">🎫</div></div>
      <div class="stat-card gold"><div class="stat-num">{{topperAverage()}}%</div><div class="stat-label">Topper Average</div><div class="stat-icon">🏆</div></div>
      <div class="stat-card red"><div class="stat-num">{{analytics().length}}</div><div class="stat-label">Subject Analytics</div><div class="stat-icon">📊</div></div>
    </div>

    <div class="card mb-24">
      <div class="form-row">
        <div class="form-group">
          <label>Class</label>
          <select [(ngModel)]="cls">
            <option *ngFor="let item of data.classes()" [value]="item">{{item}}</option>
          </select>
        </div>
        <div class="form-group">
          <label>Section</label>
          <select [(ngModel)]="sec">
            <option *ngFor="let item of data.sectionsForClass(cls)" [value]="item">{{item}}</option>
          </select>
        </div>
      </div>
    </div>

    <div class="grid-2 mb-24">
      <div class="card">
        <div class="card-title">Exam Schedule & Hall Tickets</div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Exam</th><th>Subject</th><th>Date</th><th>Room</th><th>Invigilator</th><th>Hall Ticket</th><th>Action</th></tr></thead>
            <tbody>
              <tr *ngFor="let exam of filteredExams()">
                <td>{{exam.title}}</td>
                <td>{{exam.subject}}</td>
                <td>{{exam.date}} {{exam.startTime}}-{{exam.endTime}}</td>
                <td>#{{data.getRoom(exam.roomId)?.number}}</td>
                <td>{{data.getTeacher(exam.invigilatorId)?.name}}</td>
                <td><span class="badge" [class.badge-success]="exam.hallTicketPublished" [class.badge-warning]="!exam.hallTicketPublished">{{exam.hallTicketPublished ? 'Published' : 'Pending'}}</span></td>
                <td>
                  <button class="btn btn-sm btn-primary" *ngIf="!exam.hallTicketPublished" (click)="data.publishHallTicket(exam.id)">Publish</button>
                  <button class="btn btn-sm btn-outline" *ngIf="exam.hallTicketPublished" (click)="downloadExamSheet(exam.id)">Download Sheet</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Marks Entry</div>
        <div class="form-row">
          <div class="form-group">
            <label>Exam</label>
            <select [(ngModel)]="resultDraft.examId">
              <option value="">Select exam</option>
              <option *ngFor="let exam of filteredExams()" [value]="exam.id">{{exam.subject}} · {{exam.date}}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Student</label>
            <select [(ngModel)]="resultDraft.studentId">
              <option value="">Select student</option>
              <option *ngFor="let student of classStudents()" [value]="student.id">{{student.name}} · {{student.rollNo}}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Marks Obtained</label>
            <input type="number" [(ngModel)]="resultDraft.marksObtained" min="0" />
          </div>
          <div class="form-group">
            <label>Max Marks</label>
            <input type="number" [(ngModel)]="resultDraft.maxMarks" min="1" />
          </div>
        </div>
        <button class="btn btn-primary" (click)="saveResult()">Save Result</button>
        <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Top Performers</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let topper of toppers()">
            <span>{{topper.student.name}} · {{topper.student.rollNo}}</span>
            <b>{{topper.average}}%</b>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Subject Analytics</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let item of analytics()">
            <span>{{item.subject}}</span>
            <b>{{item.average}}%</b>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list{display:grid;gap:12px}
    .feature-row{display:flex;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--border);border-radius:16px;background:rgba(255,255,255,.03)}
    @media (max-width:720px){.feature-row{flex-direction:column;align-items:flex-start}}
  `]
})
export class ExamsComponent {
  cls = '';
  sec = '';
  message = signal('');
  resultDraft = { examId: '', studentId: '', marksObtained: 0, maxMarks: 100 };

  constructor(public data: DataService) {
    this.cls = this.data.classes()[0] || '';
    this.sec = this.data.sectionsForClass(this.cls)[0] || 'A';
  }

  filteredExams = computed(() => this.data.exams().filter(item => item.class === this.cls && item.section === this.sec));
  classStudents = computed(() => this.data.getStudentsFor(this.cls, this.sec));
  toppers = computed(() => this.data.getTopPerformersFor(this.cls, this.sec));
  analytics = computed(() => this.data.getExamAnalyticsFor(this.cls, this.sec));

  publishedHallTickets() { return this.filteredExams().filter(item => item.hallTicketPublished).length; }
  topperAverage() { return this.toppers()[0]?.average || 0; }

  saveResult() {
    const exam = this.filteredExams().find(item => item.id === this.resultDraft.examId);
    if (!exam || !this.resultDraft.studentId) {
      this.message.set('Select an exam and student first.');
      return;
    }
    const percentage = (this.resultDraft.marksObtained / Math.max(this.resultDraft.maxMarks, 1)) * 100;
    const grade = percentage >= 85 ? 'A+' : percentage >= 75 ? 'A' : percentage >= 65 ? 'B+' : percentage >= 55 ? 'B' : percentage >= 40 ? 'C' : 'F';
    this.data.upsertExamResult({
      examId: exam.id,
      studentId: this.resultDraft.studentId,
      subject: exam.subject,
      marksObtained: this.resultDraft.marksObtained,
      maxMarks: this.resultDraft.maxMarks,
      grade,
    });
    this.message.set('Exam result saved and published.');
  }

  downloadExamSheet(examId: string) {
    const exam = this.filteredExams().find(item => item.id === examId);
    if (!exam) return;
    const results = this.data.examResults().filter(item => item.examId === examId);
    const content = [
      `EXAM SHEET: ${exam.title}`,
      `Class: ${exam.class} ${exam.section}`,
      `Subject: ${exam.subject}`,
      '',
      ...results.map(item => {
        const student = this.data.getStudent(item.studentId);
        return `${student?.rollNo || item.studentId} - ${student?.name || 'Student'} - ${item.marksObtained}/${item.maxMarks} - ${item.grade}`;
      }),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exam.class}-${exam.section}-${exam.subject.replace(/\s+/g, '-')}-results.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
