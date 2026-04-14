import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-hod-exams',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Exam Management</div>
        <div class="page-subtitle">Manage exam schedule, hall tickets, seating, and results</div>
      </div>
    </div>
    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.exams().length}}</div><div class="stat-label">Exam Slots</div><div class="stat-icon">📝</div></div>
      <div class="stat-card green"><div class="stat-num">{{publishedHallTickets()}}</div><div class="stat-label">Hall Tickets Published</div><div class="stat-icon">🎫</div></div>
      <div class="stat-card gold"><div class="stat-num">{{roomsUsed()}}</div><div class="stat-label">Rooms Used</div><div class="stat-icon">🏛️</div></div>
      <div class="stat-card red"><div class="stat-num">{{data.examResults().length}}</div><div class="stat-label">Results Recorded</div><div class="stat-icon">🏅</div></div>
    </div>
    <div class="card">
      <div class="card-title">Exam Schedule</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Exam</th><th>Class</th><th>Subject</th><th>Date</th><th>Room</th><th>Invigilator</th><th>Hall Ticket</th></tr></thead>
          <tbody>
            <tr *ngFor="let exam of data.exams()">
              <td>{{exam.title}}</td>
              <td>{{exam.class}} {{exam.section}}</td>
              <td>{{exam.subject}}</td>
              <td>{{exam.date}} {{exam.startTime}}-{{exam.endTime}}</td>
              <td>#{{data.getRoom(exam.roomId)?.number}}</td>
              <td>{{data.getTeacher(exam.invigilatorId)?.name}}</td>
              <td>{{exam.hallTicketPublished ? 'Published' : 'Pending'}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class ExamsComponent {
  constructor(public data: DataService) {}
  publishedHallTickets() { return this.data.exams().filter(item => item.hallTicketPublished).length; }
  roomsUsed() { return new Set(this.data.exams().map(item => item.roomId)).size; }
}
