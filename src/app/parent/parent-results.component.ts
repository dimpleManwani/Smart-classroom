import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-parent-results',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Marks & Results</div>
        <div class="page-subtitle">Review published results, topper standing, and hall ticket readiness for your child.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{results().length}}</div><div class="stat-label">Results</div><div class="stat-icon">📚</div></div>
      <div class="stat-card green"><div class="stat-num">{{average()}}%</div><div class="stat-label">Average</div><div class="stat-icon">🏅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{hallTicketsReady()}}</div><div class="stat-label">Hall Tickets Ready</div><div class="stat-icon">🎫</div></div>
      <div class="stat-card red"><div class="stat-num">{{rankHint()}}</div><div class="stat-label">Class Standing</div><div class="stat-icon">🏆</div></div>
    </div>

    <div class="card mb-24">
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
        <button class="btn btn-outline" (click)="downloadSummary()">Download Parent Summary</button>
      </div>
    </div>
  `
})
export class ParentResultsComponent {
  constructor(public auth: AuthService, public data: DataService) {}

  child = computed(() => this.data.getStudent(this.auth.currentUser()?.childId || ''));
  results = computed(() => this.data.getExamResultsForStudent(this.auth.currentUser()?.childId || ''));

  average() {
    if (!this.results().length) return 0;
    return Math.round(this.results().reduce((sum, item) => sum + item.marksObtained / item.maxMarks * 100, 0) / this.results().length);
  }

  hallTicketsReady() {
    const child = this.child();
    return child ? this.data.getUpcomingExamsFor(child.class, child.section).filter(item => item.hallTicketPublished).length : 0;
  }

  rankHint() {
    const child = this.child();
    if (!child) return '-';
    const toppers = this.data.getTopPerformersFor(child.class, child.section);
    const index = toppers.findIndex(item => item.student.id === child.id);
    return index >= 0 ? `Top ${index + 1}` : 'Tracking';
  }

  downloadSummary() {
    const child = this.child();
    if (!child) return;
    const text = [
      'PARENT RESULT SUMMARY',
      `Student: ${child.name}`,
      `Roll No: ${child.rollNo}`,
      `Average: ${this.average()}%`,
      `Hall Tickets Ready: ${this.hallTicketsReady()}`,
      '',
      ...this.results().map(item => `${item.subject}: ${item.marksObtained}/${item.maxMarks} (${item.grade})`),
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${child.rollNo}-parent-summary.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
