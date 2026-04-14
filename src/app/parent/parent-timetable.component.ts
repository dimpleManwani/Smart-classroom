import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';
import { TimetableGridComponent } from '../shared/components/timetable-grid.component';

@Component({
  selector: 'app-parent-timetable',
  standalone: true,
  imports: [CommonModule, TimetableGridComponent],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Child Timetable</div>
        <div class="page-subtitle">Weekly class plan, room details, and upcoming exams</div>
      </div>
    </div>

    <app-timetable-grid *ngIf="student()" [cls]="student()!.class" [section]="student()!.section" />

    <div class="card mt-16">
      <div class="card-title">Upcoming Exams</div>
      <div class="feature-list">
        <div class="feature-row" *ngFor="let exam of exams()">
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
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:13px; font-weight:600; color:var(--text); }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
  `]
})
export class ParentTimetableComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  student() {
    const childId = this.auth.currentUser()?.childId;
    return childId ? this.data.getStudent(childId) : null;
  }
  exams() {
    const student = this.student();
    return student ? this.data.getUpcomingExamsFor(student.class, student.section) : [];
  }
}
