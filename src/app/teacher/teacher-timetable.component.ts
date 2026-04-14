// src/app/teacher/teacher-timetable.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';
import { TimetableGridComponent } from '../shared/components/timetable-grid.component';

@Component({
  selector: 'app-teacher-timetable',
  standalone: true,
  imports: [CommonModule, TimetableGridComponent],
  template: `
    <div class="page-header">
      <div><div class="page-title">My Timetable</div><div class="page-subtitle">Your assigned classes</div></div>
    </div>

    <div class="alert alert-info" *ngIf="classGroups().length === 0">No timetable assigned yet. Contact HOD.</div>

    <app-timetable-grid *ngFor="let g of classGroups()" [cls]="g.cls" [section]="g.section" />

    <div class="card mt-16">
      <div class="card-title">All Assigned Periods</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Day</th><th>Period</th><th>Time</th><th>Class</th><th>Subject</th><th>Room</th></tr></thead>
          <tbody>
            <tr *ngFor="let tt of myTT()">
              <td>{{tt.day}}</td><td>{{tt.period}}</td><td>{{tt.time}}</td>
              <td>{{tt.class}} {{tt.section}}</td>
              <td><b>{{tt.subject}}</b></td>
              <td>{{data.getRoom(tt.roomId) ? '#'+data.getRoom(tt.roomId)!.number : '?'}}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TeacherTimetableComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  uid()  { return this.auth.currentUser()?.id || ''; }
  myTT() { return this.data.timetable().filter(tt => tt.teacherId === this.uid() && tt.approved); }
  classGroups() {
    const seen = new Set<string>();
    return this.myTT().filter(tt => {
      const key = tt.class + '-' + tt.section;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).map(tt => ({ cls: tt.class, section: tt.section }));
  }
}
